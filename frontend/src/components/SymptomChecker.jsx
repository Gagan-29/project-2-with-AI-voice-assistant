import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPortal } from "react-dom";
import { api } from "../api/client";
import MedicalChatbot from "./MedicalChatbot";
import AmbulanceTracker from "./AmbulanceTracker";
import HumanBody3D from "./HumanBody3D";

// Voice to Body Part Mapping
const BODY_PART_MAPPING = {
    "head": "Head", "skull": "Head", "face": "Head",
    "throat": "Throat", "neck": "Throat",
    "chest": "Chest", "breast": "Chest", "heart": "Chest", "lung": "Chest",
    "stomach": "Abdomen", "belly": "Abdomen", "abdomen": "Abdomen", "gut": "Abdomen",
    "pelvis": "Pelvis", "hip": "Pelvis", "groin": "Pelvis",
    "left shoulder": "Left Shoulder", "right shoulder": "Right Shoulder",
    "left arm": "Left Arm", "right arm": "Right Arm",
    "left bicep": "Left Arm", "right bicep": "Right Arm",
    "left elbow": "Left Arm", "right elbow": "Right Arm",
    "left hand": "Left Arm", "right hand": "Right Arm",
    "left leg": "Left Leg", "right leg": "Right Leg",
    "left thigh": "Left Leg", "right thigh": "Right Leg",
    "left knee": "Left Leg", "right knee": "Right Leg",
    "left foot": "Left Leg", "right foot": "Right Leg"
};

function BodyMapModal({ onClose, selectedPartsMap, onPartSelect, focusPart }) {
    const selectedCount = Object.keys(selectedPartsMap).length;

    const getIntensityLabel = (level) => {
        if (level === 1) return { text: "Mild", color: "text-yellow-400", bg: "bg-yellow-400" };
        if (level === 2) return { text: "Moderate", color: "text-orange-400", bg: "bg-orange-400" };
        if (level === 3) return { text: "Severe", color: "text-red-500", bg: "bg-red-500" };
        return { text: "Unknown", color: "text-slate-400", bg: "bg-slate-400" };
    };

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 backdrop-blur-sm animate-in fade-in duration-300 p-4">
            <div className="relative w-full max-w-[90vw] h-[85vh] bg-slate-950 rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col md:flex-row">

                {/* LEFT: 3D Canvas Area */}
                <div className="flex-1 relative bg-gradient-to-b from-slate-900 to-black h-full min-h-[50vh] md:min-h-0 order-2 md:order-1">

                    {/* Floating Title (Overlay on 3D) */}
                    <div className="absolute top-6 left-6 z-20 pointer-events-none">
                        <div className="bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-xl">
                            <h2 className="text-2xl font-bold text-white leading-none">Pain Locator</h2>
                            <p className="text-sm text-slate-400 mt-1">Click multiple times to set intensity:</p>
                            <div className="flex gap-2 mt-2">
                                <span className="flex items-center gap-1 text-[10px] text-yellow-400 bg-yellow-400/10 px-2 py-1 rounded border border-yellow-400/30">1x Mild</span>
                                <span className="flex items-center gap-1 text-[10px] text-orange-400 bg-orange-400/10 px-2 py-1 rounded border border-orange-400/30">2x Mod</span>
                                <span className="flex items-center gap-1 text-[10px] text-red-500 bg-red-500/10 px-2 py-1 rounded border border-red-500/30">3x Sev</span>
                            </div>
                        </div>
                    </div>

                    <HumanBody3D
                        selectedPartsMap={selectedPartsMap}
                        onPartSelect={onPartSelect}
                        onClose={onClose}
                        focusPart={focusPart}
                    />
                </div>

                {/* RIGHT: Sidebar Controls */}
                <div className="w-full md:w-[400px] shrink-0 bg-slate-900 border-l border-white/10 flex flex-col h-[40vh] md:h-full relative order-1 md:order-2 z-30 shadow-[-10px_0_30px_rgba(0,0,0,0.5)]">

                    {/* Sidebar Header & Close */}
                    <div className="p-5 flex items-center justify-between border-b border-white/5 bg-white/[0.02]">
                        <div>
                            <h3 className="text-lg font-bold text-white">Selected Regions</h3>
                            <p className="text-xs text-slate-500">{selectedCount} areas marked</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="h-10 w-10 flex items-center justify-center rounded-full bg-white/5 text-slate-400 hover:bg-red-500/20 hover:text-red-500 transition-all border border-transparent hover:border-red-500/50"
                            title="Close"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Selection List */}
                    <div className="flex-1 overflow-y-auto p-5 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                        {selectedCount === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                                <div className="text-4xl mb-3">📍</div>
                                <p className="text-sm font-medium text-slate-300">No areas selected</p>
                                <p className="text-xs text-slate-500 mt-1 max-w-[200px]">Interact with the 3D model to identify where you are feeling pain.</p>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-2">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-xs font-bold text-amber-500 uppercase tracking-wider">Current List</span>
                                    <button
                                        onClick={() => {
                                            onPartSelect({});
                                        }}
                                        className="text-xs text-red-400 hover:text-red-300 hover:underline"
                                    >
                                        Clear All
                                    </button>
                                </div>

                                {Object.entries(selectedPartsMap).map(([part, level]) => {
                                    const meta = getIntensityLabel(level);
                                    return (
                                        <div key={part} className="group flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-amber-500/30 hover:bg-white/10 transition-all">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-2 h-2 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.2)] ${meta.bg}`}></div>
                                                <div className="flex flex-col">
                                                    <span className="text-slate-200 text-sm font-semibold">{part}</span>
                                                    <span className={`text-[10px] uppercase font-bold tracking-wider ${meta.color}`}>{meta.text}</span>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    const newMap = { ...selectedPartsMap };
                                                    delete newMap[part];
                                                    onPartSelect(newMap);
                                                }}
                                                className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-red-400 transition-all"
                                                title="Remove"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Footer Actions */}
                    <div className="p-5 border-t border-white/10 bg-black/20 backdrop-blur-sm">
                        <button
                            onClick={onClose}
                            className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold text-lg hover:from-amber-400 hover:to-amber-500 transition-all shadow-lg shadow-amber-500/20 active:scale-[0.98] flex items-center justify-center gap-2"
                        >
                            <span>Confirm Selection</span>
                            <span className="text-black/60">→</span>
                        </button>
                    </div>
                </div>

            </div>
        </div>,
        document.body
    );
}

export default function SymptomChecker({ prefilledSymptoms }) {
    const [symptoms, setSymptoms] = useState(prefilledSymptoms || "");

    useEffect(() => {
        if (prefilledSymptoms) {
            setSymptoms(prefilledSymptoms);
        }
    }, [prefilledSymptoms]);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [showAmbulance, setShowAmbulance] = useState(false);

    // Auto-booking states
    const [autoBooking, setAutoBooking] = useState(false);
    const [bookingError, setBookingError] = useState("");
    const [appointment, setAppointment] = useState(null);
    const [isListening, setIsListening] = useState(false);
    const [language, setLanguage] = useState("en-US");

    const submitSymptoms = async (symptomsText) => {
        if (!symptomsText.trim()) return;

        setLoading(true);
        setError("");
        setResult(null);
        setAppointment(null);
        setBookingError("");
        setShowAmbulance(false);

        try {
            const res = await api.post("/triage", { symptoms: symptomsText });
            if (res.data.severity === "INVALID") {
                setError(res.data.reasoning || "Please enter valid medical symptoms.");
            } else {
                setResult(res.data);
                if (res.data.severity === "critical" || res.data.severity === "CRITICAL") {
                    // Do not auto-show ambulance, wait for user to click button
                    // setShowAmbulance(true); 
                }
            }
        } catch (err) {
            setError("Failed to analyze symptoms. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTriage = (e) => {
        e.preventDefault();
        submitSymptoms(symptoms);
    };

    const handleAutoBook = async () => {
        if (!result) return;
        setAutoBooking(true);
        setBookingError("");
        try {
            const res = await api.post("/appointments/auto-book", {
                department: result.suggestedDepartment,
                symptoms: symptoms
            });
            setAppointment(res.data);
        } catch (err) {
            setBookingError(err?.response?.data?.message || "Failed to find an available slot.");
        } finally {
            setAutoBooking(false);
        }
    };

    const [showBodyMap, setShowBodyMap] = useState(false);
    const [selectedPartsMap, setSelectedPartsMap] = useState({});
    const [focusPart, setFocusPart] = useState(null);

    const handleBodyPartSelect = (newMap) => {
        setSelectedPartsMap(newMap);

        // Generate text from map
        // Format: "Mild pain in Head. Severe pain in Chest."
        const partsText = Object.entries(newMap)
            .map(([part, level]) => {
                let intensity = "pain";
                if (level === 1) intensity = "mild pain";
                if (level === 2) intensity = "moderate pain";
                if (level === 3) intensity = "severe pain";
                return `${intensity} in ${part}`;
            })
            .join(". ");

        // We replace the entire text if body map is used (or just append? Use case says 'captures data', likely replacing or appending).
        // For simplicity and clarity, let's append or ensure it's in the text.
        // Actually, previous logic replaced specific strings. Let's just set the symptoms to the generated text + any user custom text?
        // Let's just append/replace. 
        // Note: The previous logic tried to be smart about editing text.
        // Let's keep it simple: If using body map, we populate the text field.

        setSymptoms(prev => {
            // Check if prev has any body map data and replace it, or just append.
            // Simplified approach: Just return the generated text if the box was empty or primarily body map data.
            if (!prev) return partsText;

            // If manual text exists, maybe just append?
            return partsText;
        });
    };

    const startListening = () => {
        if (!('webkitSpeechRecognition' in window)) {
            alert("Voice input is not supported in this browser. Please use Chrome.");
            return;
        }

        const recognition = new window.webkitSpeechRecognition();
        recognition.lang = language;
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => {
            setIsListening(true);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.onerror = (event) => {
            console.error("Speech recognition error", event.error);
            setIsListening(false);
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript.toLowerCase();
            const newSymptoms = symptoms ? `${symptoms} ${transcript}` : transcript;
            setSymptoms(newSymptoms);

            // Voice-to-3D Tagging Logic
            let detectedPart = null;

            // Check for specific matches (longest first to catch "left shoulder" before "shoulder")
            const keywords = Object.keys(BODY_PART_MAPPING).sort((a, b) => b.length - a.length);

            for (const key of keywords) {
                if (transcript.includes(key)) {
                    detectedPart = BODY_PART_MAPPING[key];
                    break;
                }
            }

            if (detectedPart) {
                console.log("Voice detected body part:", detectedPart);

                // 1. Open Body Map
                setShowBodyMap(true);

                // 2. Highlight Part (Severe/Red)
                setSelectedPartsMap(prev => ({
                    ...prev,
                    [detectedPart]: 3 // Auto-set to Severe
                }));

                // 3. Focus Camera
                setFocusPart(detectedPart);

                // Clear focus after animation (handled in HumanBody3D or here via timeout)
                setTimeout(() => setFocusPart(null), 2000);
            }

            submitSymptoms(newSymptoms);
        };

        recognition.start();
    };

    const reset = () => {
        setResult(null);
        setSymptoms("");
        setAppointment(null);
        setBookingError("");
        setIsChatOpen(false);
        setShowAmbulance(false);
        setShowBodyMap(false);
        setSelectedPartsMap({});
    };

    return (
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-black/40 p-6 shadow-xl backdrop-blur-md transition-all hover:shadow-2xl h-full flex flex-col">
            <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 dark:bg-amber-500/20 text-2xl">
                    🤖
                </div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">AI Symptom Check</h2>
            </div>

            {showAmbulance && (
                <AmbulanceTracker onClose={() => setShowAmbulance(false)} />
            )}

            {!result ? (
                <form onSubmit={handleCreateTriage} className="flex-1 flex flex-col gap-4">
                    <div className="flex-1">
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">
                            Describe your symptoms or use the options below.
                        </p>


                        {/* 3D Body Map Toggle */}
                        <div className="flex justify-end mb-2">
                            <button
                                type="button"
                                onClick={() => setShowBodyMap(true)}
                                className={`text-xs px-3 py-1 rounded-full border transition-all flex items-center gap-1 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 shadow-sm`}
                            >
                                📍 Open 3D Body Map
                            </button>
                        </div>

                        {/* Full-Screen Modal for 3D Body Map - Portal to Body */}
                        {showBodyMap && (
                            <BodyMapModal
                                onClose={() => setShowBodyMap(false)}
                                selectedPartsMap={selectedPartsMap}
                                onPartSelect={handleBodyPartSelect}
                                focusPart={focusPart}
                            />
                        )}

                        <textarea
                            className="w-full h-32 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 p-3 text-sm text-slate-900 dark:text-slate-200 focus:border-amber-500 focus:outline-none resize-none placeholder-slate-400 dark:placeholder-slate-500 transition-colors"
                            placeholder="e.g. Severe chest pain, shortness of breath..."
                            value={symptoms}
                            onChange={(e) => setSymptoms(e.target.value)}
                        />
                        <div className="flex justify-end gap-2 mt-2">
                            <select
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs rounded border border-slate-200 dark:border-slate-700 px-2 py-1 focus:outline-none focus:border-amber-500 transition-colors"
                            >
                                <option value="en-US">English</option>
                                <option value="te-IN">Telugu</option>
                                <option value="ta-IN">Tamil</option>
                            </select>
                            <button
                                type="button"
                                onClick={startListening}
                                className={`p-2 rounded-full transition-all ${isListening ? 'bg-red-500/20 text-red-500 animate-pulse' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                                title="Voice Input"
                            >
                                🎤
                            </button>
                        </div>
                    </div>
                    {error && <p className="text-xs text-red-600">{error}</p>}
                    <button
                        type="submit"
                        disabled={loading || !symptoms.trim()}
                        className="w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-bold text-white dark:text-black shadow-md hover:bg-amber-600 disabled:opacity-50 transition-all"
                    >
                        {loading ? "Analyzing..." : "Analyze Symptoms"}
                    </button>
                </form>
            ) : (
                <div className="flex-1 flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">

                    {/* Assessment Result Card */}
                    <div className={`rounded-xl p-4 border ${result.severity === "critical"
                        ? "bg-red-100 dark:bg-red-900/20 border-red-200 dark:border-red-900/50"
                        : "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-900/50"
                        }`}>
                        <div className={`text-xs font-bold uppercase tracking-wider mb-1 ${result.severity === "critical" ? "text-red-600 dark:text-red-400" : "text-slate-500 dark:text-slate-400"
                            }`}>
                            Assessment
                        </div>

                        <div className="flex items-center justify-between mb-2">
                            <span className="text-slate-600 dark:text-slate-300 font-medium">Severity:</span>
                            <span
                                className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${result.severity === "critical"
                                    ? "bg-red-200 dark:bg-red-900/40 text-red-700 dark:text-red-300 animate-pulse"
                                    : "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300"
                                    }`}
                            >
                                {result.severity}
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-slate-600 dark:text-slate-300 font-medium">Suggested:</span>
                            <span className="font-bold text-slate-900 dark:text-white capitalize">
                                {result.suggestedDepartment}
                            </span>
                        </div>
                    </div>

                    {/* Action Area */}
                    {appointment ? (
                        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-900/50 p-4 text-center">
                            <div className="text-3xl mb-2">✅</div>
                            <h3 className="font-bold text-emerald-600 dark:text-emerald-400 mb-1">Appointment Confirmed!</h3>
                            <p className="text-sm text-emerald-600 dark:text-emerald-300 mb-2">
                                Dr. {appointment.doctorId?.name}
                            </p>
                            <div className="inline-block bg-white/50 dark:bg-black/50 px-3 py-1 rounded-lg border border-emerald-200 dark:border-emerald-900/50 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 mb-4">
                                {new Date(appointment.slot.start).toLocaleString()}
                            </div>
                            <Link to="/patient" className="text-xs font-bold text-emerald-600 dark:text-emerald-400 underline">
                                View details in Portal
                            </Link>
                            <button onClick={reset} className="mt-4 w-full text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">Check another</button>
                        </div>
                    ) : result.severity === "critical" ? (
                        <div className="flex flex-col gap-3">
                            <p className="text-xs font-bold text-red-600 dark:text-red-500">
                                Recommended Action: Immediate medical attention required.
                            </p>
                            {bookingError && <p className="text-xs text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20 p-2 rounded">{bookingError}</p>}

                            <button
                                onClick={handleAutoBook}
                                disabled={autoBooking}
                                className="w-full rounded-xl bg-red-600 px-4 py-3 text-center text-sm font-bold text-white shadow-lg shadow-red-500/30 hover:bg-red-700 hover:scale-[1.02] transition-all disabled:opacity-70 disabled:scale-100"
                            >
                                {autoBooking ? "Booking..." : "🚨 Book Immediate Appointment"}
                            </button>
                            <button
                                onClick={() => setShowAmbulance(true)}
                                className="w-full rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-2 text-center text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-all flex items-center justify-center gap-2"
                            >
                                🚑 Call Ambulance
                            </button>
                            <button
                                onClick={reset}
                                className="w-full text-xs text-slate-500 dark:text-slate-400 underline"
                            >
                                Cancel / Check Another
                            </button>
                        </div>
                    ) : (
                        <div className="mt-auto flex flex-col gap-2">
                            <button
                                onClick={() => setIsChatOpen(true)}
                                className="w-full rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-center text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-all flex items-center justify-center gap-2"
                            >
                                <span>💬</span> Chat with AI Doctor
                            </button>
                            <Link
                                to="/patient"
                                className="w-full rounded-xl bg-amber-500 px-4 py-3 text-center text-sm font-bold text-white dark:text-black shadow-md hover:bg-amber-600 transition-all"
                            >
                                Book Appointment →
                            </Link>
                            <button
                                onClick={reset}
                                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-black/50 px-4 py-2 text-center text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-all"
                            >
                                Check Another
                            </button>
                        </div>
                    )}
                </div>
            )}
            <MedicalChatbot isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} initialContext={symptoms} />
        </div>
    );
}
