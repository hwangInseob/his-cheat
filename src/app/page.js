"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import styles from "./page.module.css";

const TIMER_COUNT = 10;

export default function Home() {
  const [rows, setRows] = useState([
    Array.from({ length: TIMER_COUNT }, () => ({
      elapsed: 0,
      isRunning: false,
      lastTick: null,
    })),
  ]);

  const requestRef = useRef();

  const updateTimers = useRef();
  updateTimers.current = () => {
    setRows((prevRows) =>
      prevRows.map((row) =>
        row.map((timer) => {
          if (!timer.isRunning) return timer;
          const now = Date.now();
          const delta = now - (timer.lastTick || now);
          return {
            ...timer,
            elapsed: timer.elapsed + delta,
            lastTick: now,
          };
        })
      )
    );
    requestRef.current = requestAnimationFrame(updateTimers.current);
  };

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(updateTimers.current);
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      Array.from({ length: TIMER_COUNT }, () => ({
        elapsed: 0,
        isRunning: false,
        lastTick: null,
      })),
    ]);
  };

  const removeRow = (rowIndex) => {
    if (rows.length <= 1) {
      alert("최소 한 개의 세트가 필요합니다!");
      return;
    }
    if (confirm("이 세트를 삭제하시겠습니까?")) {
      setRows((prev) => prev.filter((_, i) => i !== rowIndex));
    }
  };

  const toggleTimer = (rowIndex, timerIndex) => {
    setRows((prevRows) =>
      prevRows.map((row, rI) => {
        if (rI !== rowIndex) return row;
        return row.map((timer, tI) => {
          if (tI !== timerIndex) return timer;
          const isNowRunning = !timer.isRunning;
          return {
            ...timer,
            isRunning: isNowRunning,
            lastTick: isNowRunning ? Date.now() : null,
          };
        });
      })
    );
  };

  const resetTimer = (rowIndex, timerIndex) => {
    setRows((prevRows) =>
      prevRows.map((row, rI) => {
        if (rI !== rowIndex) return row;
        return row.map((timer, tI) => {
          if (tI !== timerIndex) return timer;
          return {
            elapsed: 0,
            isRunning: false,
            lastTick: null,
          };
        });
      })
    );
  };

  const resetAllTimers = () => {
    if (confirm("모든 세트의 타이머를 초기화하시겠습니까?")) {
      setRows((prev) =>
        prev.map(() =>
          Array.from({ length: TIMER_COUNT }, () => ({
            elapsed: 0,
            isRunning: false,
            lastTick: null,
          }))
        )
      );
    }
  };

  const formatTime = (ms) => {
    return (ms / 1000).toFixed(2);
  };

  const copyToExcel = () => {
    const timeData = rows
      .map((row) => row.map((t) => formatTime(t.elapsed)).join("\t"))
      .join("\n");
    navigator.clipboard.writeText(timeData).then(() => {
      alert("엑셀 형식(다중 행 Tab 구분)으로 복사되었습니다!");
    });
  };

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>HIS CHEAT</h1>
        <p className={styles.subtitle}>
          Multi-Set High Precision Timer Dashboard
        </p>
      </header>

      <section className={styles.rowContainer}>
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className={styles.rowWrapper}>
            <div className={styles.rowHeader}>
              <span className={styles.rowLabel}>SET {rowIndex + 1}</span>
              <button
                className={styles.removeRowBtn}
                onClick={() => removeRow(rowIndex)}
              >
                삭제
              </button>
            </div>
            <div className={styles.timerGrid}>
              {row.map((timer, timerIndex) => (
                <div key={timerIndex} className={styles.card}>
                  <span className={styles.timerIndex}>SLOT {timerIndex + 1}</span>
                  <div className={styles.timeDisplay}>
                    {formatTime(timer.elapsed)}
                  </div>
                  <div className={styles.controls}>
                    <button
                      className={`${styles.btn} ${
                        timer.isRunning ? styles.btnStop : styles.btnStart
                      }`}
                      onClick={() => toggleTimer(rowIndex, timerIndex)}
                    >
                      {timer.isRunning ? "STOP" : "START"}
                    </button>
                    <button
                      className={styles.btn}
                      onClick={() => resetTimer(rowIndex, timerIndex)}
                    >
                      RESET
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      <div className={styles.actions}>
        <button className={styles.addRowBtn} onClick={addRow}>
          + 새 세트 추가 (10칸)
        </button>
        <button className={styles.copyBtn} onClick={copyToExcel}>
          <Image
            src="/file.svg"
            alt="Copy"
            width={20}
            height={20}
            style={{ filter: "invert(1)" }}
          />
          모든 시간 복사 (Excel용)
        </button>
        <button className={styles.resetAllBtn} onClick={resetAllTimers}>
          전체 초기화
        </button>
      </div>

      <footer className={styles.footer}>
        <p>© 2026 His-Cheat Multi-Timer. Optimized for Excel.</p>
      </footer>
    </main>
  );
}
