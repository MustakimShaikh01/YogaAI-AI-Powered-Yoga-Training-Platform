"""
Training script — generate synthetic data and train a RandomForestClassifier.
Run this once to create the pose_classifier.joblib model.

Usage:
    python training/train.py
"""
import os
import sys
import numpy as np
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

POSES = [
    "mountain_pose",
    "tree_pose",
    "warrior_1",
    "warrior_2",
    "cobra_pose",
    "child_pose",
    "downward_dog",
]

N_SAMPLES_PER_CLASS = 300
FEATURE_DIM = 132  # 33 landmarks × 4 (x, y, z, visibility)
MODEL_OUT = os.path.join(os.path.dirname(__file__), "../backend/app/ai/models/pose_classifier.joblib")

POSE_SIGNATURES = {
    # Each entry adds small offsets to specific landmark positions
    # to give each class a distinctive cluster in feature space.
    "mountain_pose": {"base": 0.50, "wrist_y": 0.6, "hip_y": 0.7},
    "tree_pose":     {"base": 0.45, "wrist_y": 0.5, "hip_y": 0.65},
    "warrior_1":     {"base": 0.40, "wrist_y": 0.3, "hip_y": 0.80},
    "warrior_2":     {"base": 0.42, "wrist_y": 0.35, "hip_y": 0.78},
    "cobra_pose":    {"base": 0.80, "wrist_y": 0.85, "hip_y": 0.90},
    "child_pose":    {"base": 0.85, "wrist_y": 0.88, "hip_y": 0.92},
    "downward_dog":  {"base": 0.50, "wrist_y": 0.55, "hip_y": 0.40},
}


def generate_sample(pose: str) -> np.ndarray:
    sig = POSE_SIGNATURES[pose]
    features = np.random.normal(loc=sig["base"], scale=0.05, size=FEATURE_DIM).astype(np.float32)
    # Wrist landmarks (15, 16) → indices 60:64 and 64:68
    features[60] = np.random.normal(sig["wrist_y"], 0.02)
    features[64] = np.random.normal(sig["wrist_y"], 0.02)
    # Hip landmarks (23, 24) → indices 92:96 and 96:100
    features[92] = np.random.normal(sig["hip_y"], 0.02)
    features[96] = np.random.normal(sig["hip_y"], 0.02)
    return np.clip(features, 0.0, 1.0)


def main():
    print("Generating synthetic training data...")
    X, y = [], []
    for pose in POSES:
        for _ in range(N_SAMPLES_PER_CLASS):
            X.append(generate_sample(pose))
            y.append(pose)

    X = np.array(X)
    y = np.array(y)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    print(f"Training RandomForestClassifier on {len(X_train)} samples...")
    clf = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)
    clf.fit(X_train, y_train)

    print("\nClassification Report:")
    y_pred = clf.predict(X_test)
    print(classification_report(y_test, y_pred))

    os.makedirs(os.path.dirname(MODEL_OUT), exist_ok=True)
    joblib.dump(clf, MODEL_OUT)
    print(f"\nModel saved → {MODEL_OUT}")


if __name__ == "__main__":
    main()
