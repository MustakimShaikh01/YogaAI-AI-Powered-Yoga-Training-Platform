"""
Pose classifier — wraps a trained sklearn RandomForestClassifier.
Falls back to a rule-based heuristic when no model file is present.
"""
import os
import joblib
import numpy as np
try:
    import onnxruntime as ort
except ImportError:
    ort = None
from typing import Tuple, Optional
from app.config import get_settings

settings = get_settings()

POSE_LABELS = [
    "mountain_pose",
    "tree_pose",
    "warrior_1",
    "warrior_2",
    "cobra_pose",
    "child_pose",
    "downward_dog",
    "unknown",
]


class PoseClassifier:
    def __init__(self):
        self._model = None
        self._onnx_session = None
        self._load()

    def _load(self):
        # 1. Try Loading ONNX
        onnx_path = settings.MODEL_PATH.replace(".joblib", ".onnx")
        if ort and os.path.exists(onnx_path):
            try:
                self._onnx_session = ort.InferenceSession(onnx_path)
                print(f"[PoseClassifier] Loaded ONNX model from {onnx_path}")
                return
            except Exception as e:
                print(f"[PoseClassifier] Failed to load ONNX: {e}")

        # 2. Fallback to Joblib
        path = settings.MODEL_PATH
        if os.path.exists(path):
            try:
                self._model = joblib.load(path)
                print(f"[PoseClassifier] Loaded model from {path}")
            except Exception as e:
                print(f"[PoseClassifier] Failed to load model: {e}")
        else:
            print("[PoseClassifier] No trained model found — using rule-based fallback.")

    def predict(self, features: Optional[np.ndarray]) -> Tuple[str, float]:
        """
        Returns (pose_label, confidence_0_to_1).
        """
        if features is None:
            return "unknown", 0.0

        # ONNX Inference
        if self._onnx_session:
            try:
                input_name = self._onnx_session.get_inputs()[0].name
                # features shape (132,) -> (1, 132)
                res = self._onnx_session.run(None, {input_name: features.reshape(1, -1).astype(np.float32)})
                # res[0] is labels, res[1] is probabilities list of dicts
                label = res[0][0]
                # res[1] looks like [{'mountain': 0.9, 'tree': 0.1}]
                probs = res[1][0]
                confidence = float(probs[label])
                return label, round(confidence, 3)
            except Exception as e:
                print(f"[PoseClassifier] ONNX prediction error: {e}")

        # sklearn Fallback
        if self._model is not None:
            try:
                proba = self._model.predict_proba([features])[0]
                idx = int(np.argmax(proba))
                label = self._model.classes_[idx]
                confidence = float(proba[idx])
                return label, round(confidence, 3)
            except Exception as e:
                print(f"[PoseClassifier] Prediction error: {e}")

        # ── Rule-based heuristic (no model loaded) ──────────────────────────
        return self._rule_based(features)

    def _rule_based(self, features: np.ndarray) -> Tuple[str, float]:
        """Simple heuristic using landmark positions as a demo fallback."""
        try:
            # landmarks are packed as [x, y, z, vis] × 33
            lm = features.reshape(33, 4)
            left_wrist_y  = lm[15][1]
            right_wrist_y = lm[16][1]
            left_shoulder_y  = lm[11][1]
            right_shoulder_y = lm[12][1]
            left_ankle_y  = lm[27][1]
            right_ankle_y = lm[28][1]

            # Both wrists above shoulders → upward arms (Warrior 1 / Mountain)
            if left_wrist_y < left_shoulder_y and right_wrist_y < right_shoulder_y:
                return "warrior_1", 0.72

            # Ankles far apart → wide stance (Warrior 2)
            if abs(left_ankle_y - right_ankle_y) < 0.05:
                return "mountain_pose", 0.65

            return "tree_pose", 0.55
        except Exception:
            return "unknown", 0.0

    def reload(self):
        """Hot-reload model after retraining."""
        self._load()


# Singleton
_classifier: Optional[PoseClassifier] = None


def get_classifier() -> PoseClassifier:
    global _classifier
    if _classifier is None:
        _classifier = PoseClassifier()
    return _classifier
