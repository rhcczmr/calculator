"use client";
import { useState, useCallback, useEffect } from "react";

const BUTTONS = [
  ["C", "±", "%", "÷"],
  ["7", "8", "9", "×"],
  ["4", "5", "6", "−"],
  ["1", "2", "3", "+"],
  ["0", ".", "="],
];

const isOperator = (val) => ["÷", "×", "−", "+"].includes(val);
const isSpecial = (val) => ["C", "±", "%"].includes(val);

const KEY_MAP = {
  "0": "0", "1": "1", "2": "2", "3": "3", "4": "4",
  "5": "5", "6": "6", "7": "7", "8": "8", "9": "9",
  ".": ".", "+": "+", "-": "−", "*": "×", "/": "÷",
  Enter: "=", "=": "=", Backspace: "C", Escape: "C", "%": "%",
};

export default function Calculator() {
  const [display, setDisplay] = useState("0");
  const [prevValue, setPrevValue] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [history, setHistory] = useState("");
  const [activeBtn, setActiveBtn] = useState(null);

  const calculate = useCallback((a, b, op) => {
    const numA = parseFloat(a);
    const numB = parseFloat(b);
    switch (op) {
      case "+": return numA + numB;
      case "−": return numA - numB;
      case "×": return numA * numB;
      case "÷": return numB === 0 ? "Error" : numA / numB;
      default: return numB;
    }
  }, []);

  const formatNumber = (num) => {
    if (num === "Error") return "Error";
    const str = String(num);
    if (str.includes(".")) {
      const [intPart, decPart] = str.split(".");
      const formatted = parseFloat(intPart).toLocaleString("en-US");
      return `${formatted}.${decPart}`;
    }
    return parseFloat(num).toLocaleString("en-US", { maximumFractionDigits: 10 });
  };

  const handleInput = useCallback(
    (value) => {
      if (value === "C") {
        setDisplay("0");
        setPrevValue(null);
        setOperator(null);
        setWaitingForOperand(false);
        setHistory("");
        return;
      }

      if (value === "±") {
        setDisplay((d) => (d.startsWith("-") ? d.slice(1) : d === "0" ? "0" : "-" + d));
        return;
      }

      if (value === "%") {
        setDisplay((d) => String(parseFloat(d) / 100));
        return;
      }

      if (isOperator(value)) {
        if (operator && !waitingForOperand) {
          const result = calculate(prevValue, display, operator);
          const formatted = typeof result === "number" ? parseFloat(result.toFixed(10)) : result;
          setDisplay(String(formatted));
          setPrevValue(String(formatted));
          setHistory(`${formatted} ${value}`);
        } else {
          setPrevValue(display);
          setHistory(`${display} ${value}`);
        }
        setOperator(value);
        setWaitingForOperand(true);
        return;
      }

      if (value === "=") {
        if (operator && prevValue !== null) {
          const result = calculate(prevValue, display, operator);
          const formatted = typeof result === "number" ? parseFloat(result.toFixed(10)) : result;
          setHistory(`${prevValue} ${operator} ${display} =`);
          setDisplay(String(formatted));
          setPrevValue(null);
          setOperator(null);
          setWaitingForOperand(false);
        }
        return;
      }

      if (value === ".") {
        if (waitingForOperand) {
          setDisplay("0.");
          setWaitingForOperand(false);
          return;
        }
        if (!display.includes(".")) {
          setDisplay((d) => d + ".");
        }
        return;
      }

      if (waitingForOperand) {
        setDisplay(value);
        setWaitingForOperand(false);
      } else {
        setDisplay((d) => (d === "0" ? value : d.length < 15 ? d + value : d));
      }
    },
    [display, prevValue, operator, waitingForOperand, calculate]
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      const mapped = KEY_MAP[e.key];
      if (mapped) {
        e.preventDefault();
        handleInput(mapped);
        setActiveBtn(mapped);
        setTimeout(() => setActiveBtn(null), 120);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleInput]);

  const displayFontSize =
    display.length > 12 ? "clamp(1.2rem, 4vw, 1.5rem)" :
    display.length > 8 ? "clamp(1.5rem, 5vw, 2rem)" :
    "clamp(2rem, 7vw, 2.8rem)";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Outfit:wght@300;400;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { height: 100%; overflow: hidden; }

        .calc-btn {
          font-family: 'Outfit', sans-serif;
          font-size: clamp(1rem, 4vw, 1.25rem);
          font-weight: 500;
          padding: clamp(14px, 4vw, 18px);
          border-radius: clamp(10px, 3vw, 14px);
          cursor: pointer;
          outline: none;
          transition: all 0.15s ease;
          letter-spacing: 0.5px;
          -webkit-tap-highlight-color: transparent;
          user-select: none;
          touch-action: manipulation;
        }
        .calc-btn:hover {
          transform: scale(1.06);
          filter: brightness(1.2);
        }
        .calc-btn:active, .calc-btn.pressed {
          transform: scale(0.94) !important;
          filter: brightness(0.9) !important;
        }

        @media (max-width: 380px) {
          .calc-btn {
            padding: 12px;
            font-size: 0.95rem;
          }
        }
      `}</style>

      <div style={{
        minHeight: "100vh",
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(160deg, #0a0a0f 0%, #111128 40%, #0d1117 100%)",
        fontFamily: "'Outfit', sans-serif",
        position: "relative",
        overflow: "hidden",
        padding: "16px",
      }}>
        <div style={{
          position: "absolute",
          width: "400px",
          height: "400px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(242,153,74,0.08) 0%, transparent 70%)",
          top: "20%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          pointerEvents: "none",
        }} />

        <div style={{
          width: "100%",
          maxWidth: "360px",
          background: "linear-gradient(145deg, rgba(25,25,40,0.95), rgba(15,15,25,0.98))",
          borderRadius: "clamp(20px, 5vw, 28px)",
          padding: "clamp(16px, 4vw, 24px)",
          boxShadow: "0 25px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.05)",
          backdropFilter: "blur(20px)",
          position: "relative",
          zIndex: 1,
        }}>
          <div style={{
            background: "rgba(0,0,0,0.3)",
            borderRadius: "clamp(12px, 3vw, 18px)",
            padding: "clamp(16px, 4vw, 20px) clamp(16px, 4vw, 24px)",
            marginBottom: "clamp(14px, 3vw, 20px)",
            minHeight: "clamp(90px, 20vw, 110px)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            alignItems: "flex-end",
            border: "1px solid rgba(255,255,255,0.04)",
          }}>
            <div style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: "clamp(0.7rem, 2.5vw, 0.85rem)",
              color: "rgba(160,210,219,0.5)",
              fontWeight: 300,
              marginBottom: "8px",
              letterSpacing: "1px",
              minHeight: "1.2em",
            }}>
              {history || "\u00A0"}
            </div>
            <div style={{
              fontFamily: "'DM Mono', monospace",
              fontWeight: 400,
              color: "#f0f0f0",
              letterSpacing: "1px",
              lineHeight: 1.2,
              wordBreak: "break-all",
              textAlign: "right",
              width: "100%",
              transition: "font-size 0.15s ease",
              fontSize: displayFontSize,
            }}>
              {formatNumber(display)}
            </div>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "clamp(6px, 2vw, 10px)",
          }}>
            {BUTTONS.flat().map((btn, i) => {
              const isOp = isOperator(btn);
              const isSp = isSpecial(btn);
              const isZero = btn === "0";
              const isEqual = btn === "=";

              let bg = "rgba(255,255,255,0.06)";
              let color = "#e8e8e8";
              let border = "1px solid rgba(255,255,255,0.08)";

              if (isOp) {
                bg = "linear-gradient(135deg, #f2994a, #eb5757)";
                color = "#fff";
                border = "none";
              } else if (isEqual) {
                bg = "linear-gradient(135deg, #6fcf97, #27ae60)";
                color = "#fff";
                border = "none";
              } else if (isSp) {
                bg = "rgba(255,255,255,0.12)";
                color = "#a0d2db";
              }

              return (
                <button
                  key={`${btn}-${i}`}
                  className={`calc-btn${activeBtn === btn ? " pressed" : ""}`}
                  onClick={() => handleInput(btn)}
                  style={{
                    background: bg,
                    color,
                    border,
                    gridColumn: isZero ? "span 2" : undefined,
                  }}
                >
                  {btn}
                </button>
              );
            })}
          </div>

          <div style={{
            textAlign: "center",
            marginTop: "clamp(12px, 3vw, 18px)",
            fontFamily: "'DM Mono', monospace",
            fontSize: "0.65rem",
            fontWeight: 300,
            color: "rgba(255,255,255,0.12)",
            letterSpacing: "6px",
            textTransform: "uppercase",
          }}>
            CALC
          </div>
        </div>
      </div>
    </>
  );
}