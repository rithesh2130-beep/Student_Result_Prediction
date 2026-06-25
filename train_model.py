import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report

# -----------------------------
# Generate Dataset
# -----------------------------
np.random.seed(42)

n = 500

study_hours = np.random.randint(1, 13, n)
attendance = np.random.randint(40, 101, n)
previous_marks = np.random.randint(30, 101, n)
assignments = np.random.randint(0, 11, n)
sleep_hours = np.random.randint(4, 11, n)

score = (
    study_hours * 5 +
    attendance * 0.2 +
    previous_marks * 0.5 +
    assignments * 2 +
    sleep_hours
)

result = np.where(score >= 70, 1, 0)

data = pd.DataFrame({
    "Hours_Study": study_hours,
    "Attendance": attendance,
    "Previous_Marks": previous_marks,
    "Assignments_Done": assignments,
    "Sleep_Hours": sleep_hours,
    "Result": result
})

data.to_csv("dataset.csv", index=False)

# -----------------------------
# Prepare Data
# -----------------------------
X = data.drop("Result", axis=1)
y = data["Result"]

# -----------------------------
# Split Data
# -----------------------------
X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.2,
    random_state=42
)

# -----------------------------
# Scale Data
# -----------------------------
scaler = StandardScaler()

X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# -----------------------------
# Train Model
# -----------------------------
model = LogisticRegression(max_iter=1000)

model.fit(X_train_scaled, y_train)

# -----------------------------
# Test Model
# -----------------------------
predictions = model.predict(X_test_scaled)

accuracy = accuracy_score(y_test, predictions)

print("="*40)
print("MODEL TRAINED SUCCESSFULLY")
print("="*40)

print(f"Accuracy : {accuracy*100:.2f}%")

print("\nConfusion Matrix")
print(confusion_matrix(y_test, predictions))

print("\nClassification Report")
print(classification_report(y_test, predictions))

# -----------------------------
# Save Model
# -----------------------------
joblib.dump(model, "model.pkl")
joblib.dump(scaler, "scaler.pkl")

print("\nModel saved as model.pkl")
print("Scaler saved as scaler.pkl")