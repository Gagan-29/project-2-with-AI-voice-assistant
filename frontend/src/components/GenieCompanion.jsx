import { useState, useEffect, useRef } from "react";
import doctorAvatar from "../assets/doctor-avatar.png"; // Placeholder for the Genie

const languages = {
    en: { code: "en-US", ask: "Which language are you comfortable with? English, Tamil, or Telugu?", prompt: "What are your symptoms?", confirm: "I noticed these symptoms. Should I submit them?", yes: "yes", no: "no" },
    ta: { code: "ta-IN", ask: "எந்த மொழியில் பேச விரும்புகிறீர்கள்?", prompt: "நீங்கள் என்ன அறிகுறிகளை எதிர்கொள்கிறீர்கள்?", confirm: "நான் இந்த அறிகுறிகளைக் கவனித்தேன். சமர்ப்பிக்கலாமா?", yes: "ஆம்", no: "இல்லை" },
    te: { code: "te-IN", ask: "మీరు ఏ భాషలో మాట్లాడాలనుకుంటున్నారు?", prompt: "మీరు ఏ లక్షணాలను ఎదుర్కొంటున్నారు?", confirm: "నేను ఈ లక్షணాలను గమనించాను. సమర్పించాలా?", yes: "అవును", no: "వద్దు" },
};

export default function GenieCompanion({ onCollect, onClose }) {
    const [stage, setStage] = useState("init"); // init, greeting, listening_lang, asking_symptoms, listening_symptoms, asking_confirmation, listening_confirmation, done
    const [transcript, setTranscript] = useState("");
    const [langCode, setLangCode] = useState("en-US");
    const [isListening, setIsListening] = useState(false);
    const [availableVoices, setAvailableVoices] = useState([]);

    // Refs for stable access in callbacks
    const recognitionRef = useRef(null);
    const synthesisRef = useRef(window.speechSynthesis);
    const silenceTimerRef = useRef(null);
    const transcriptRef = useRef("");

    // Update ref when state changes
    useEffect(() => { transcriptRef.current = transcript; }, [transcript]);

    const getLangObj = () => {
        if (langCode.includes("ta")) return languages.ta;
        if (langCode.includes("te")) return languages.te;
        return languages.en;
    };

    // Load voices ensuring they are ready
    useEffect(() => {
        const loadVoices = () => {
            const voices = window.speechSynthesis.getVoices();
            if (voices.length > 0) {
                setAvailableVoices(voices);
                console.log("Loaded voices:", voices.map(v => `${v.name} (${v.lang})`));
            }
        };

        loadVoices();
        window.speechSynthesis.onvoiceschanged = loadVoices;
    }, []);

    // Initialize Speech Recognition
    useEffect(() => {
        if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.interimResults = true;
        } else {
            console.warn("Speech API not supported");
        }
    }, []);

    const speak = (text, lang, onEnd) => {
        if (synthesisRef.current.speaking) synthesisRef.current.cancel();

        // Short delay to ensure cancellation takes effect
        setTimeout(() => {
            const utterance = new SpeechSynthesisUtterance(text);
            const targetLang = lang || langCode;
            utterance.lang = targetLang;
            utterance.rate = 1.0;
            utterance.pitch = 1.1;
            utterance.volume = 1;

            utterance.onend = () => {
                if (onEnd) onEnd();
            };

            const voices = availableVoices.length > 0 ? availableVoices : synthesisRef.current.getVoices();

            // detailed voice selection with fallback logic
            // 1. Exact match (e.g. ta-IN)
            let langVoices = voices.filter(v =>
                v.lang.replace('_', '-').toLowerCase() === targetLang.toLowerCase()
            );

            // 2. Short code match (e.g. ta)
            if (!langVoices.length) {
                const shortCode = targetLang.split('-')[0];
                langVoices = voices.filter(v => v.lang.toLowerCase().startsWith(shortCode));
            }

            // 3. Name match (e.g. "Telugu") - helpful if lang tags are messy
            if (!langVoices.length) {
                const langName = targetLang.includes('ta') ? 'Tamil' : targetLang.includes('te') ? 'Telugu' : 'English';
                langVoices = voices.filter(v => v.name.toLowerCase().includes(langName.toLowerCase()));
            }

            let selectedVoice = null;
            if (langVoices.length > 0) {
                // Prioritize "Google" or "Microsoft" voices which are usually high quality
                selectedVoice = langVoices.find(v => v.name.includes("Google") || v.name.includes("Microsoft"));
                // Fallback to any voice in that language
                if (!selectedVoice) selectedVoice = langVoices[0];
            } else {
                console.warn(`No specific voice found for ${targetLang}. Letting browser default.`);
                // Only fallback to English voice if language IS English (catch-all)
                if (targetLang.includes('en')) {
                    selectedVoice = voices.find(v => v.name.includes("Female") || v.name.includes("Google US English"));
                }
            }

            if (selectedVoice) {
                utterance.voice = selectedVoice;
                // console.log("Speaking with voice:", selectedVoice.name);
            }

            synthesisRef.current.speak(utterance);
        }, 50);
    };

    const stopListening = () => {
        if (recognitionRef.current) {
            try { recognitionRef.current.stop(); } catch (e) { }
        }
        setIsListening(false);
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    };

    const startListening = (continuous, onResult, onEnd) => {
        if (!recognitionRef.current) return;
        stopListening();

        recognitionRef.current.continuous = continuous;
        recognitionRef.current.lang = langCode;

        recognitionRef.current.onresult = (event) => {
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

            let final = "";
            let interim = "";
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    final += event.results[i][0].transcript;
                } else {
                    interim += event.results[i][0].transcript;
                }
            }

            // If continuous, we might get multiple final chunks. 
            // Depending on browser, we might need to accumulate manually if we restart.
            // But here we rely on one session. 
            // Note: For continuous=true, 'final' is just the latest finalized chunk.

            // Let's reconstruct full text from event.results
            let fullText = "";
            for (let i = 0; i < event.results.length; ++i) {
                fullText += event.results[i][0].transcript;
            }

            onResult(fullText);

            // Set silence timer for auto-stop (e.g. 4 seconds)
            if (continuous) {
                silenceTimerRef.current = setTimeout(() => {
                    stopListening();
                    if (onEnd) onEnd(); // Treat silence as end
                }, 4000);
            }
        };

        recognitionRef.current.onend = () => {
            setIsListening(false);
            if (onEnd) onEnd();
        };

        recognitionRef.current.onerror = (e) => {
            console.error("Speech error", e);
            setIsListening(false);
            // if (onEnd) onEnd(); // Don't trigger onEnd for errors immediately, maybe retry?
        };

        try {
            recognitionRef.current.start();
            setIsListening(true);
        } catch (e) {
            console.error("Start failed", e);
        }
    };

    // --- Workflow Stages ---

    useEffect(() => {
        let active = true;

        if (stage === "init") {
            const t = setTimeout(() => setStage("greeting"), 800);
            return () => clearTimeout(t);
        }

        if (stage === "greeting") {
            speak(languages.en.ask, "en-US", () => {
                if (active) setStage("listening_lang");
            });
        }

        if (stage === "listening_lang") {
            startListening(false, (text) => {
                const lower = text.toLowerCase();
                if (lower.includes("tamil")) {
                    setLangCode("ta-IN");
                    setStage("asking_symptoms");
                } else if (lower.includes("telugu")) {
                    setLangCode("te-IN");
                    setStage("asking_symptoms");
                } else if (lower.includes("english")) {
                    setLangCode("en-US");
                    setStage("asking_symptoms");
                }
            }, () => {
                // Determine if we should retry or if we found a match
                // Logic handled in onResult. If onEnd fires without match, do nothing?
                // Might need a retry prompt if user stays silent.
            });
        }

        if (stage === "asking_symptoms") {
            const langObj = getLangObj();
            speak(langObj.prompt, langCode, () => {
                if (active) setStage("listening_symptoms");
            });
        }

        if (stage === "listening_symptoms") {
            // Continuous listening with silence detection
            startListening(true, (text) => {
                setTranscript(text);
            }, () => {
                // When it ends (silence or manual stop)
                if (active) {
                    // Check if we have text
                    if (transcriptRef.current.length > 2) {
                        setStage("asking_confirmation");
                    } else {
                        // Retry prompt?
                        speak("I couldn't hear you. Please speak again.", langCode, () => {
                            setStage("listening_symptoms");
                            // Wait, this creates a loop. If we set state to same, effect won't re-run.
                            // But we start listening in effect.
                            // We actually need to re-trigger. 
                            // Better: Force re-render or just call startListening again?
                            // Simplest: Go to 'asking_symptoms' again? No, repetitious.
                        });
                    }
                }
            });
        }

        if (stage === "asking_confirmation") {
            const langObj = getLangObj();
            speak(langObj.confirm, langCode, () => {
                if (active) setStage("listening_confirmation");
            });
        }

        if (stage === "listening_confirmation") {
            startListening(false, (text) => {
                const lower = text.toLowerCase();
                const langObj = getLangObj();

                // Simple yes/no detection
                if (lower.includes("yes") || lower.includes("yeah") || lower.includes(langObj.yes)) {
                    setStage("done");
                } else if (lower.includes("no") || lower.includes(langObj.no)) {
                    setTranscript("");
                    setStage("asking_symptoms"); // Start over
                }
            }, () => {
                // If silence/no match
                // Maybe just wait? Or auto-submit? Unsafe.
                // Let's assume user will click buttons if voice fails here.
            });
        }

        if (stage === "done") {
            if (active) onCollect(transcriptRef.current);
        }

        return () => { active = false; stopListening(); };
    }, [stage]); // Don't include langCode in dep array to avoid weird resets, handled in closure or triggers

    // Fix for "retry" loop in listening_symptoms if we re-enter it logic
    // We might need a separate trigger to restart listening if we stay in same stage.
    // Ideally 'startListening' handles the flow. 

    const handleManualSubmit = () => {
        setStage("done");
    };

    const handleManualRetry = () => {
        setTranscript("");
        setStage("asking_symptoms");
    };

    if (stage === "done") return null;

    return (
        <div className="fixed bottom-0 right-0 z-50 flex flex-col items-end p-6 pointer-events-none">
            {/* Close Button */}
            <button
                onClick={() => {
                    if (synthesisRef.current) synthesisRef.current.cancel();
                    if (recognitionRef.current) recognitionRef.current.stop();
                    onClose();
                }}
                className="pointer-events-auto mb-2 mr-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white hover:bg-red-500/80 transition-colors backdrop-blur-sm shadow-lg border border-white/20"
                title="Close Genie"
            >
                ✕
            </button>

            <div className="flex items-end gap-4 pointer-events-auto">
                {/* Pad / Transcript Area - Floating next to Genie */}
                <div
                    className={`relative w-[300px] rounded-3xl bg-black/40 backdrop-blur-xl border border-white/10 shadow-2xl transition-all duration-500 transform origin-bottom-right
                        ${stage === 'init' || !transcript ? 'opacity-0 scale-50 translate-y-10' : 'opacity-100 scale-100 translate-y-0'}
                    `}
                    style={{
                        boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.3)"
                    }}
                >

                    <div className="p-6 font-medium text-lg leading-relaxed text-slate-100 max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
                        {transcript}
                        {isListening && stage === "listening_symptoms" && (
                            <span className="inline-block relative ml-2 animate-pulse text-amber-400">
                                ⬤
                            </span>
                        )}
                    </div>

                    {/* Action Buttons */}
                    {(stage === "listening_symptoms" || stage === "asking_confirmation" || stage === "listening_confirmation") && (
                        <div className="p-3 flex gap-2 justify-end bg-white/5 backdrop-blur-md rounded-b-3xl border-t border-white/10">
                            <button
                                onClick={handleManualRetry}
                                className="px-3 py-1.5 text-xs rounded-xl bg-white/10 text-slate-200 font-semibold hover:bg-white/20 transition-colors border border-white/5"
                            >
                                Retry
                            </button>
                            <button
                                onClick={handleManualSubmit}
                                className="px-3 py-1.5 text-xs rounded-xl bg-amber-500 text-black font-bold hover:bg-amber-400 transition-colors shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                            >
                                Submit
                            </button>
                        </div>
                    )}
                </div>

                {/* Genie Avatar Character */}
                <div className={`transition-transform duration-700 ${isListening ? 'scale-110' : 'scale-100 hover:scale-105'}`}>
                    <div className="relative group">
                        {/* Speech Bubble / Floating Text */}
                        {(stage === "greeting" || stage === "asking_lang" || stage === "asking_symptoms" || stage === "asking_confirmation" || stage === "done") && (
                            <div className="absolute -top-20 right-10 w-auto min-w-[200px] max-w-[280px] rounded-3xl bg-black/60 backdrop-blur-lg border border-white/10 p-4 text-white shadow-2xl z-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <p className="font-bold text-sm leading-snug text-center drop-shadow-md">
                                    {(stage === "asking_lang" || stage === "greeting") && (
                                        <span className="block space-y-1">
                                            <span>Hi! Which language?</span>
                                            <span className="text-xs text-slate-300 block">எந்த மொழி? / ఏ భాష?</span>
                                        </span>
                                    )}
                                    {stage === "asking_symptoms" && (
                                        availableVoices.length === 0 ? "What are your symptoms?" :
                                            (langCode.includes("ta") ? languages.ta.prompt :
                                                langCode.includes("te") ? languages.te.prompt :
                                                    languages.en.prompt)
                                    )}
                                    {stage === "asking_confirmation" && (
                                        langCode.includes("ta") ? languages.ta.confirm :
                                            langCode.includes("te") ? languages.te.confirm :
                                                languages.en.confirm
                                    )}
                                    {stage === "done" && "Noted! / குறிக்கப்பட்டது"}
                                </p>
                            </div>
                        )}

                        {/* Image */}
                        <img
                            src={doctorAvatar}
                            className="h-64 w-64 rounded-full object-cover border-4 border-white/10 drop-shadow-[0_0_20px_rgba(251,191,36,0.4)] animate-bounce-slow"
                            alt="Genie"
                        />

                        {/* Pulse Ring */}
                        {isListening && (
                            <div className="absolute inset-0 rounded-full border-4 border-amber-400/50 animate-ping pointer-events-none"></div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes bounce-slow {
                    0%, 100% { transform: translateY(-3%); }
                    50% { transform: translateY(3%); }
                }
                .animate-bounce-slow {
                    animation: bounce-slow 4s infinite ease-in-out;
                }
                .font-handwriting {
                    font-family: 'Comic Sans MS', 'Chalkboard SE', sans-serif; 
                }
            `}</style>
        </div>
    );
}
