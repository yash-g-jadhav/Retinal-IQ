const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function analyzeRetina(
  image: File,
  patient: {
    age: string;
    duration: string;
    hba1c: string;
    hypertension: boolean;
    kidneyDisease: boolean;
    heartDisease: boolean;
    highCholesterol: boolean;
  }
) {
  const formData = new FormData();

  formData.append("image", image);

  formData.append("age", patient.age);
  formData.append("diabetes_duration", patient.duration);
  formData.append("hba1c", patient.hba1c);

  formData.append(
    "hypertension",
    patient.hypertension ? "1" : "0"
  );

  formData.append(
    "kidney",
    patient.kidneyDisease ? "1" : "0"
  );

  formData.append(
    "heart",
    patient.heartDisease ? "1" : "0"
  );

  formData.append(
    "cholesterol",
    patient.highCholesterol ? "1" : "0"
  );

  const response = await fetch(`${API_URL}/predict`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Prediction failed");
  }

  return await response.json();
}