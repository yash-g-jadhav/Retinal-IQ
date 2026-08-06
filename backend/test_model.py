from pathlib import Path
from model import predict_dr

BASE_DIR = Path(__file__).resolve().parent
image_path = BASE_DIR / "uploads" / "R96.2.jpg"

result = predict_dr(str(image_path))

print(result)