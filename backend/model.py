import torch
import torch.nn.functional as F
import timm
import joblib
from PIL import Image
from torchvision import transforms
from pathlib import Path

# -------------------------------
# Device
# -------------------------------

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# -------------------------------
# Image Transform
# -------------------------------

transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

# -------------------------------
# Load Label Encoder
# -------------------------------

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"
label_encoder = joblib.load(MODEL_DIR / "label_encoder.pkl")

# -------------------------------
# Load Model
# -------------------------------

model = timm.create_model(
    "efficientnet_b0",
    pretrained=False,
    num_classes=3
)

model.load_state_dict(
    torch.load(
        MODEL_DIR / "RetinalIQ_DR_Model.pth",
        map_location=device
    )
)

model.to(device)
model.eval()

DR_DESCRIPTIONS = {
    "NODR": {
        "title": "No Diabetic Retinopathy",
        "description": "No visible signs of diabetic retinopathy were detected in the retinal image. Regular annual screening is recommended."
    },

    "MILD": {
        "title": "Mild Diabetic Retinopathy",
        "description": "Early retinal abnormalities consistent with Mild Diabetic Retinopathy were detected. Regular ophthalmic follow-up and good diabetes control are recommended."
    },

    "MODERATE": {
        "title": "Moderate Diabetic Retinopathy",
        "description": "Moderate retinal changes suggest an increased risk of disease progression. Ophthalmology consultation and close monitoring are advised."
    }
}

# -------------------------------
# Prediction Function
# -------------------------------

def predict_dr(image_path):

    image = Image.open(image_path).convert("RGB")

    image = transform(image)

    image = image.unsqueeze(0).to(device)

    with torch.no_grad():

        outputs = model(image)

        probabilities = F.softmax(outputs, dim=1)

        confidence, prediction = torch.max(
            probabilities,
            dim=1
        )

    prediction = prediction.item()

    dr_grade = label_encoder.inverse_transform(
        [prediction]
    )[0]

    return {
        "grade": dr_grade,
        "title": DR_DESCRIPTIONS[dr_grade]["title"],
        "description": DR_DESCRIPTIONS[dr_grade]["description"],
        "confidence": round(confidence.item() * 100, 1)
    }