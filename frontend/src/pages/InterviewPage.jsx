import { useState, useEffect, useRef, useCallback } from "react"
import { useParams, useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import * as faceapi from "face-api.js"
import { getCandidate, getQuestions, submitInterview } from "../utils/api"

const MODELS_URL = "https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/weights"

export default function InterviewPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [candidate, setCandidate] = useState(null)
  const [phase, setPhase] = useState("loading")
  const [questions, setQuestions] = useState([])

  const [currentQ, setCurrentQ] = useState(0)
  const [currentAnswer, setCurrentAnswer] = useState("")
  const [transcript, setTranscript] = useState([])
  const [emotionData, setEmotionData] = useState([])
  const [timeLeft, setTimeLeft] = useState(120)
  const [startTime, setStartTime] = useState(null)

  const [faceLoaded, setFaceLoaded] = useState(false)
  const [currentEmotion, setCurrentEmotion] = useState("neutral")
  const [eyeContact, setEyeContact] = useState(true)

  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const recognitionRef = useRef(null)
  const timerRef = useRef(null)
  const emotionRef = useRef(null)

  /* ============================= */
  /* LOAD DATA */
  /* ============================= */
  useEffect(() => {
    async function loadData() {
      try {
        const cRes = await getCandidate(id)
        setCandidate(cRes.data)

        const qRes = await getQuestions(cRes.data.jobRole)
        setQuestions(qRes.data.questions)

        setPhase("setup")
      } catch (err) {
        toast.error("Failed to load interview data")
        navigate("/")
      }
    }
    loadData()
  }, [id, navigate])

  /* ============================= */
  /* LOAD FACE API MODELS */
  /* ============================= */
  useEffect(() => {
    async function loadModels() {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODELS_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODELS_URL),
          faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODELS_URL),
        ])
        setFaceLoaded(true)
        console.log("Face API Loaded")
      } catch (err) {
        console.error("Model load error:", err)
      }
    }
    loadModels()
  }, [])

  /* ============================= */
  /* CLEANUP */
  /* ============================= */
  const cleanup = () => {
    clearInterval(timerRef.current)
    clearInterval(emotionRef.current)

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
  }

 useEffect(() => {
  if (phase === "question" && videoRef.current && streamRef.current) {
    videoRef.current.srcObject = streamRef.current
  }
}, [phase])
  /* ============================= */
  /* START CAMERA */
  /* ============================= */
const startCamera = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    })

    streamRef.current = stream
    setStartTime(Date.now())
    setPhase("question")
    startQuestion(0)

  } catch (err) {
    alert(`Camera error: ${err.name} — ${err.message}`)
  }
}

  /* ============================= */
  /* EMOTION DETECTION */
  /* ============================= */
  const startEmotionDetection = () => {
    if (!startTime) return

    emotionRef.current = setInterval(async () => {
      if (!videoRef.current) return

      let detection = null
      let expressions = { happy: 0.5, neutral: 0.5, fearful: 0, angry: 0, sad: 0, surprised: 0, disgusted: 0 }
      let dominant = 'neutral'
      let ec = true

      if (faceLoaded) {
        try {
          detection = await faceapi
            .detectSingleFace(
              videoRef.current,
              new faceapi.TinyFaceDetectorOptions()
            )
            .withFaceLandmarks(true)
            .withFaceExpressions()

          if (detection) {
            expressions = detection.expressions
            const box = detection.detection.box
            const centerX = box.x + box.width / 2
            const videoCenter = videoRef.current.videoWidth / 2
            ec = Math.abs(centerX - videoCenter) < videoCenter * 0.3

            dominant = Object.entries(expressions)
              .sort((a, b) => b[1] - a[1])[0][0]
          }
        } catch (err) {
          console.error('Face detection error:', err)
        }
      }

      // Always accumulate emotion data, even with defaults
      setEmotionData(prev => [...prev, {
        timestamp: Math.floor((Date.now() - startTime) / 1000),
        emotion: expressions,
        dominantEmotion: dominant,
        eyeContact: ec
      }])

      setCurrentEmotion(dominant)
      setEyeContact(ec)
    }, 1500)
  }

  /* ============================= */
  /* SPEECH SYNTHESIS (TTS) */
  /* ============================= */
  const speakQuestion = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.9
      utterance.pitch = 1
      utterance.volume = 0.8
      speechSynthesis.speak(utterance)
    } else {
      toast.error("Text-to-speech not supported in this browser")
    }
  }
  const startSpeech = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      toast.error("Speech Recognition not supported")
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = "en-US"
    recognition.continuous = true

    recognition.onresult = event => {
      let text = ""
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          text += event.results[i][0].transcript + " "
        }
      }
      if (text) setCurrentAnswer(prev => prev + text)
    }

    recognition.start()
    recognitionRef.current = recognition
  }

  const stopSpeech = () => {
    if (recognitionRef.current) recognitionRef.current.stop()
  }

  /* ============================= */
  /* QUESTION HANDLER */
  /* ============================= */
  const startQuestion = useCallback((index) => {
    setCurrentQ(index)
    setCurrentAnswer("")
    setTimeLeft(120)

    startSpeech()
    startEmotionDetection()

    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          handleNext(index)
          return 0
        }
        return t - 1
      })
    }, 1000)
  }, [])

  const handleNext = (index) => {
    clearInterval(timerRef.current)
    clearInterval(emotionRef.current)
    stopSpeech()

    const duration = 120 - timeLeft // approximate

    setTranscript(prev => [
      ...prev,
      {
        questionIndex: index,
        question: questions[index],
        answer: currentAnswer,
        keywords: [], // TODO: extract keywords
        relevanceScore: 0, // TODO: calculate
        duration
      }
    ])

    if (index + 1 < questions.length) {
      startQuestion(index + 1)
    } else {
      setPhase("review")
      cleanup()
    }
  }

  /* ============================= */
  /* UI */
  /* ============================= */
  return (
    <div className="min-h-screen p-8 max-w-4xl mx-auto">

      {phase === "loading" && (
        <div className="text-center">
          <p>Loading interview...</p>
        </div>
      )}

      {phase === "setup" && (
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">AI Interview for {candidate?.name}</h1>
          <p className="mb-4">Job Role: {candidate?.jobRole}</p>
          <button
            onClick={startCamera}
            className="bg-blue-600 text-white px-6 py-3 rounded"
          >
            Start Interview
          </button>
        </div>
      )}

      {phase === "question" && (
        <div className="grid md:grid-cols-2 gap-6">

          <div>
            <h2 className="text-lg font-semibold mb-2">
              Question {currentQ + 1}
            </h2>
            <div className="mb-4 flex items-start gap-3">
              <p className="flex-1">{questions[currentQ]}</p>
              <button
                onClick={() => speakQuestion(questions[currentQ])}
                className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700"
                title="Listen to question"
              >
                🔊
              </button>
            </div>

            <textarea
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              rows={6}
              className="w-full border p-3 rounded"
              placeholder="Type your answer here... (speech recognition is also active)"
            />

            <p className="mt-2 text-red-500 font-mono">
              Time: {Math.floor(timeLeft / 60)}:
              {String(timeLeft % 60).padStart(2, "0")}
            </p>

            <button
              onClick={() => handleNext(currentQ)}
              className="mt-4 bg-green-600 text-white px-4 py-2 rounded"
            >
              Next
            </button>
          </div>

          <div>
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full rounded bg-black"
            />
            <div className="mt-3">
              <p>Emotion: {currentEmotion}</p>
              <p>{eyeContact ? "Eye Contact ✓" : "Look at camera"}</p>
            </div>
          </div>

        </div>
      )}

      {phase === "review" && (
        <div>
          <h2 className="text-xl font-bold mb-4">Interview Complete</h2>
          {transcript.map((item, i) => (
            <div key={i} className="mb-4 p-4 border rounded">
              <p className="font-semibold">{item.question}</p>
              <p>{item.answer}</p>
            </div>
          ))}
          <button
            onClick={async () => {
              try {
                const duration = Math.floor((Date.now() - startTime) / 1000)
                console.log('Submitting interview - emotionData length:', emotionData.length)
                await submitInterview(id, { transcript, emotionData, duration })
                toast.success("Interview submitted!")
                navigate(`/resume/${id}`)
              } catch (err) {
                toast.error("Failed to submit interview")
              }
            }}
            className="bg-blue-600 text-white px-6 py-3 rounded mr-4"
          >
            Submit Interview
          </button>
          <button
            onClick={() => navigate("/")}
            className="bg-gray-600 text-white px-6 py-3 rounded"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  )
}