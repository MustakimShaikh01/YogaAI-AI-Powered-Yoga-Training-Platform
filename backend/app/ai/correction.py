"""
Correction Engine — generates human-readable coaching feedback
based on joint angles and pose type.
"""
from typing import List, Dict


# Per-pose angle thresholds (degrees)
POSE_RULES: Dict[str, List[Dict]] = {
    "mountain_pose": [
        {"joint": "left_knee",  "min": 165, "max": 195, "msg": "Straighten your left knee"},
        {"joint": "right_knee", "min": 165, "max": 195, "msg": "Straighten your right knee"},
        {"joint": "left_hip",   "min": 170, "max": 195, "msg": "Align your left hip"},
        {"joint": "right_hip",  "min": 170, "max": 195, "msg": "Align your right hip"},
    ],
    "tree_pose": [
        {"joint": "left_knee",  "min": 165, "max": 195, "msg": "Keep your standing leg straight"},
        {"joint": "left_hip",   "min": 160, "max": 200, "msg": "Open your hip more"},
    ],
    "warrior_1": [
        {"joint": "left_knee",  "min": 80, "max": 100, "msg": "Bend your front knee to 90°"},
        {"joint": "right_knee", "min": 165, "max": 195, "msg": "Straighten your back leg"},
        {"joint": "left_shoulder",  "min": 170, "max": 200, "msg": "Raise your left arm higher"},
        {"joint": "right_shoulder", "min": 170, "max": 200, "msg": "Raise your right arm higher"},
    ],
    "warrior_2": [
        {"joint": "left_knee",  "min": 80, "max": 100, "msg": "Bend your front knee to 90°"},
        {"joint": "right_knee", "min": 165, "max": 195, "msg": "Keep your back leg straight"},
        {"joint": "left_elbow",  "min": 160, "max": 200, "msg": "Extend your left arm fully"},
        {"joint": "right_elbow", "min": 160, "max": 200, "msg": "Extend your right arm fully"},
    ],
    "cobra_pose": [
        {"joint": "left_elbow",  "min": 130, "max": 180, "msg": "Press your palms down, elbows slightly bent"},
        {"joint": "right_elbow", "min": 130, "max": 180, "msg": "Press your palms down, elbows slightly bent"},
    ],
    "downward_dog": [
        {"joint": "left_knee",  "min": 155, "max": 195, "msg": "Straighten your left leg"},
        {"joint": "right_knee", "min": 155, "max": 195, "msg": "Straighten your right leg"},
        {"joint": "left_hip",   "min": 50,  "max": 90,  "msg": "Push your hips up and back"},
        {"joint": "right_hip",  "min": 50,  "max": 90,  "msg": "Push your hips up and back"},
    ],
}

GENERIC_RULES = [
    {"joint": "left_shoulder",  "min": 0, "max": 360, "msg": ""},
]


def generate_feedback(pose: str, angles: Dict[str, float]) -> List[str]:
    """
    Compare measured angles against pose-specific thresholds.
    Returns list of correction messages (empty = perfect form!).
    """
    messages: List[str] = []
    rules = POSE_RULES.get(pose, [])

    for rule in rules:
        joint = rule["joint"]
        measured = angles.get(joint)
        if measured is None:
            continue
        if not (rule["min"] <= measured <= rule["max"]):
            if rule["msg"]:
                messages.append(rule["msg"])

    if not messages:
        messages.append("Great form! Hold this pose.")

    return messages


def compute_accuracy(pose: str, angles: Dict[str, float]) -> float:
    """
    Compute accuracy as the fraction of joints within target range.
    Returns a value in [0, 1].
    """
    rules = POSE_RULES.get(pose, [])
    if not rules:
        return 0.75  # default when no rules exist

    correct = 0
    for rule in rules:
        joint = rule["joint"]
        measured = angles.get(joint)
        if measured is not None and rule["min"] <= measured <= rule["max"]:
            correct += 1

    return round(correct / len(rules), 3)
