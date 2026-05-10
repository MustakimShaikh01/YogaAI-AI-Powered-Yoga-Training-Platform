"""
MediaPipe-based pose detection engine.
Runs fully on CPU — no GPU required.
"""
import cv2
import numpy as np
import mediapipe as mp
from typing import Optional, Tuple, List, Dict

mp_pose = mp.solutions.pose
mp_drawing = mp.solutions.drawing_utils
mp_drawing_styles = mp.solutions.drawing_styles


class PoseDetector:
    """
    Wraps MediaPipe Pose to detect 33 body landmarks per frame.
    Thread-safe when used with a context manager.
    """

    def __init__(self, min_detection_confidence: float = 0.5, min_tracking_confidence: float = 0.5):
        self.pose = mp_pose.Pose(
            static_image_mode=False,
            model_complexity=1,            # 0=lite, 1=full, 2=heavy — 1 is best CPU balance
            smooth_landmarks=True,
            enable_segmentation=False,
            min_detection_confidence=min_detection_confidence,
            min_tracking_confidence=min_tracking_confidence,
        )

    def process_frame(self, frame_bgr: np.ndarray) -> Tuple[Optional[object], np.ndarray]:
        """
        Process a single BGR frame.
        Returns (mediapipe_results, annotated_frame).
        """
        rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
        rgb.flags.writeable = False
        results = self.pose.process(rgb)
        rgb.flags.writeable = True

        annotated = frame_bgr.copy()
        if results.pose_landmarks:
            mp_drawing.draw_landmarks(
                annotated,
                results.pose_landmarks,
                mp_pose.POSE_CONNECTIONS,
                landmark_drawing_spec=mp_drawing_styles.get_default_pose_landmarks_style(),
            )
        return results, annotated

    def extract_landmarks(self, results) -> Optional[List[Dict]]:
        """Convert MediaPipe landmarks to a serializable list of dicts."""
        if not results or not results.pose_landmarks:
            return None
        lm_list = []
        for idx, lm in enumerate(results.pose_landmarks.landmark):
            lm_list.append(
                {
                    "id": idx,
                    "x": round(lm.x, 4),
                    "y": round(lm.y, 4),
                    "z": round(lm.z, 4),
                    "visibility": round(lm.visibility, 4),
                }
            )
        return lm_list

    def extract_features(self, results) -> Optional[np.ndarray]:
        """
        Build a flat feature vector from landmarks for ML classification.
        Uses Pose World Landmarks (Phase 10) for 3D real-world coordinates.
        Returns shape (132,) — 33 landmarks × 4 values (x, y, z, visibility).
        """
        if not results or not results.pose_world_landmarks:
            return None
        coords = []
        for lm in results.pose_world_landmarks.landmark:
            coords.extend([lm.x, lm.y, lm.z, lm.visibility])
        return np.array(coords, dtype=np.float32)

    def close(self):
        self.pose.close()

    def __enter__(self):
        return self

    def __exit__(self, *_):
        self.close()
