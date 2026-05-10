"""
WebSocket endpoint — realtime pose detection pipeline.

Frame flow:
  Client (binary JPEG) → MediaPipe → Feature Extraction →
  ML Classification → Correction Engine → JSON response
"""
import asyncio
import base64
import json
import time
from collections import deque
from typing import Deque, List

import cv2
import numpy as np
from fastapi import WebSocket, WebSocketDisconnect

from app.ai.pose_detector import PoseDetector
from app.ai.classifier import get_classifier
from app.ai.features import (
    compute_joint_angles,
    compute_balance_score,
    compute_stability_score,
)
from app.ai.correction import generate_feedback, compute_accuracy

LANDMARK_HISTORY_LEN = 10
FRAME_SKIP = 2  # process every Nth frame to reduce CPU load


async def pose_websocket_handler(websocket: WebSocket):
    await websocket.accept()

    detector = PoseDetector()
    classifier = get_classifier()

    landmark_history: Deque[List] = deque(maxlen=LANDMARK_HISTORY_LEN)
    frame_count = 0

    try:
        while True:
            data = await websocket.receive()

            # Support both text (base64) and binary frame formats
            if "bytes" in data and data["bytes"]:
                frame_bytes = data["bytes"]
            elif "text" in data and data["text"]:
                try:
                    payload = json.loads(data["text"])
                    b64 = payload.get("frame", "")
                    frame_bytes = base64.b64decode(b64)
                except Exception:
                    await websocket.send_json({"error": "invalid_frame"})
                    continue
            else:
                continue

            frame_count += 1
            if frame_count % FRAME_SKIP != 0:
                continue  # skip frames to reduce CPU usage

            # Decode JPEG → numpy array
            try:
                nparr = np.frombuffer(frame_bytes, np.uint8)
                frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
                if frame is None:
                    continue
                # Resize to 640×480 for efficiency
                frame = cv2.resize(frame, (640, 480))
            except Exception:
                continue

            t0 = time.perf_counter()

            # Pose detection
            results, annotated = detector.process_frame(frame)
            landmarks = detector.extract_landmarks(results)
            features = detector.extract_features(results)

            # Classification
            pose_label, confidence = classifier.predict(features)

            # Feature engineering
            angles = compute_joint_angles(landmarks) if landmarks else {}
            balance = compute_balance_score(landmarks) if landmarks else 0.0

            if landmarks:
                landmark_history.append(landmarks)
            stability = compute_stability_score(list(landmark_history))

            # Correction feedback
            feedback_msgs = generate_feedback(pose_label, angles)
            accuracy = compute_accuracy(pose_label, angles)
            overall_score = int((accuracy * 0.6 + balance * 0.2 + stability * 0.2) * 100)

            elapsed_ms = round((time.perf_counter() - t0) * 1000, 1)

            response = {
                "pose": pose_label,
                "confidence": confidence,
                "accuracy": accuracy,
                "balance": balance,
                "stability": stability,
                "score": overall_score,
                "feedback": feedback_msgs,
                "angles": angles,
                "landmarks": landmarks,
                "processing_ms": elapsed_ms,
            }

            await websocket.send_json(response)

    except WebSocketDisconnect:
        print("[WebSocket] Client disconnected")
    except Exception as e:
        print(f"[WebSocket] Error: {e}")
    finally:
        detector.close()
