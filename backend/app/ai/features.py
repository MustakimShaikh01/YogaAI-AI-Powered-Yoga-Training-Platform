"""
Feature engineering — joint angles, balance, symmetry.
These features augment raw landmarks for better classification.
"""
import numpy as np
from typing import Dict, Optional


def _angle(a: np.ndarray, b: np.ndarray, c: np.ndarray) -> float:
    """
    Compute the angle (degrees) at joint B formed by vectors BA and BC.
    θ = arccos( (A-B)·(C-B) / (|A-B| |C-B|) )
    """
    ba = a - b
    bc = c - b
    cosine = np.dot(ba, bc) / (np.linalg.norm(ba) * np.linalg.norm(bc) + 1e-9)
    cosine = np.clip(cosine, -1.0, 1.0)
    return float(np.degrees(np.arccos(cosine)))


def compute_joint_angles(lm_list) -> Dict[str, float]:
    """
    Given a list of 33 landmark dicts, compute key joint angles.
    Returns a dictionary of angle_name -> degrees.
    """
    if lm_list is None or len(lm_list) < 33:
        return {}

    def pt(idx):
        l = lm_list[idx]
        return np.array([l["x"], l["y"]])

    # MediaPipe landmark indices
    # Shoulders: 11, 12  |  Elbows: 13, 14  |  Wrists: 15, 16
    # Hips: 23, 24       |  Knees: 25, 26   |  Ankles: 27, 28
    angles = {
        "left_elbow":    _angle(pt(11), pt(13), pt(15)),
        "right_elbow":   _angle(pt(12), pt(14), pt(16)),
        "left_shoulder": _angle(pt(13), pt(11), pt(23)),
        "right_shoulder":_angle(pt(14), pt(12), pt(24)),
        "left_hip":      _angle(pt(11), pt(23), pt(25)),
        "right_hip":     _angle(pt(12), pt(24), pt(26)),
        "left_knee":     _angle(pt(23), pt(25), pt(27)),
        "right_knee":    _angle(pt(24), pt(26), pt(28)),
    }
    return {k: round(v, 2) for k, v in angles.items()}


def compute_balance_score(lm_list) -> float:
    """Estimate lateral balance: 1.0 = perfect, 0.0 = very unbalanced."""
    if lm_list is None or len(lm_list) < 33:
        return 0.0
    left_shoulder_y  = lm_list[11]["y"]
    right_shoulder_y = lm_list[12]["y"]
    left_hip_y       = lm_list[23]["y"]
    right_hip_y      = lm_list[24]["y"]
    shoulder_diff = abs(left_shoulder_y - right_shoulder_y)
    hip_diff      = abs(left_hip_y - right_hip_y)
    imbalance = (shoulder_diff + hip_diff) / 2.0
    return round(float(np.clip(1.0 - imbalance * 10, 0.0, 1.0)), 3)


def compute_stability_score(landmark_history) -> float:
    """
    Measure stability from a short history of landmark lists.
    Lower variance = more stable.
    """
    if not landmark_history or len(landmark_history) < 2:
        return 1.0
    try:
        frames = []
        for lm_list in landmark_history:
            flat = [v for lm in lm_list for v in [lm["x"], lm["y"]]]
            frames.append(flat)
        arr = np.array(frames, dtype=np.float32)
        variance = float(np.mean(np.var(arr, axis=0)))
        stability = float(np.clip(1.0 - variance * 200, 0.0, 1.0))
        return round(stability, 3)
    except Exception:
        return 1.0
