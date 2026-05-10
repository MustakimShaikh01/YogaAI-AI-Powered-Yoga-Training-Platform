import cv2
import csv
import os
import numpy as np
from app.ai.pose_detector import PoseDetector

# Configuration
SAVE_PATH = "training/dataset.csv"
POSES = [
    "mountain_pose",
    "tree_pose",
    "warrior_1",
    "warrior_2",
    "cobra_pose",
    "child_pose",
    "downward_dog"
]

def main():
    detector = PoseDetector()
    cap = cv2.VideoCapture(0)
    
    current_pose_idx = 0
    print(f"--- DATA COLLECTION TOOL ---")
    print(f"Current Pose: {POSES[current_pose_idx]}")
    print(f"Controls: 's' to save frame, 'n' for next pose, 'q' to quit")

    # Ensure header exists
    if not os.path.exists(SAVE_PATH):
        with open(SAVE_PATH, 'w', newline='') as f:
            writer = csv.writer(f)
            header = [f"lm_{i}_{coord}" for i in range(33) for coord in ['x', 'y', 'z', 'v']]
            header.append("label")
            writer.writerow(header)

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret: break
        
        # Mirror for display
        frame = cv2.flip(frame, 1)
        
        results, annotated = detector.process_frame(frame)
        
        cv2.putText(annotated, f"Pose: {POSES[current_pose_idx]}", (10, 30), 
                    cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
        cv2.imshow("YogaAI Collector", annotated)
        
        key = cv2.waitKey(1) & 0xFF
        
        if key == ord('s'):
            features = detector.extract_features(results)
            if features is not None:
                with open(SAVE_PATH, 'a', newline='') as f:
                    writer = csv.writer(f)
                    row = features.tolist()
                    row.append(POSES[current_pose_idx])
                    writer.writerow(row)
                print(f"Saved {POSES[current_pose_idx]} sample")
            else:
                print("No landmarks detected!")
                
        elif key == ord('n'):
            current_pose_idx = (current_pose_idx + 1) % len(POSES)
            print(f"Switched to: {POSES[current_pose_idx]}")
            
        elif key == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()
    detector.close()

if __name__ == "__main__":
    main()
