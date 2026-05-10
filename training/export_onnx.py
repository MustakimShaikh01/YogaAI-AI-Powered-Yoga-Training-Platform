import os
import joblib
import numpy as np
from skl2onnx import convert_sklearn
from skl2onnx.common.data_types import FloatTensorType

# Paths
MODEL_IN = "backend/app/ai/models/pose_classifier.joblib"
MODEL_OUT = "backend/app/ai/models/pose_classifier.onnx"

def main():
    if not os.path.exists(MODEL_IN):
        print(f"Error: No model found at {MODEL_IN}. Train a model first.")
        return

    print(f"Loading model from {MODEL_IN}...")
    clf = joblib.load(MODEL_IN)

    # Define input type (132 features)
    initial_type = [('float_input', FloatTensorType([None, 132]))]
    
    print("Converting to ONNX...")
    onx = convert_sklearn(clf, initial_types=initial_type)
    
    with open(MODEL_OUT, "wb") as f:
        f.write(onx.SerializeToString())
    
    print(f"Successfully exported to {MODEL_OUT} ✓")

if __name__ == "__main__":
    main()
