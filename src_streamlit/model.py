"""
EPITECH PROJECT, 2025
TARDIS - Prédiction des Retards SNCF
File description:
Model training and real-time delay prediction.
"""

import pandas as pd
import numpy as np
import streamlit as st
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score


def train_prediction_model(data):
    """Train a delay prediction model."""
    features = [
        "Month",
        "DayOfWeek",
        "WeekOfYear",
        "Number of scheduled trains",
        "Average journey time",
    ]
    available = [f for f in features if f in data.columns]
    encoded = pd.get_dummies(data["Departure station"], prefix="station")
    X = pd.concat([data[available], encoded], axis=1).fillna(0)
    y = data["Average delay of all trains at arrival"].fillna(0)

    mask = ~X.isnull().any(axis=1)
    X, y = X[mask], y[mask]

    if len(X) == 0:
        return None, [], {}

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    return (
        model,
        X.columns.tolist(),
        {"mse": mean_squared_error(y_test, y_pred), "r2": r2_score(y_test, y_pred)},
    )


def predict_delay(data):
    """Display UI and perform real-time delay prediction."""
    st.write("**Paramètres de prédiction**")
    station = st.selectbox(
        "Station de départ", data["Departure station"].dropna().unique()
    )
    month = st.slider("Mois", 1, 12, 6)
    day = st.slider("Jour de la semaine", 0, 6, 1)
    journey_time = st.number_input("Durée du trajet (min)", 30, 500, 120)
    scheduled_trains = st.number_input("Trains programmés", 1, 1000, 100)

    if st.button("Prédire le retard", type="primary"):
        model, cols, metrics = train_prediction_model(data)
        if model is None:
            st.error("Échec de l'entraînement du modèle.")
            return

        pred = pd.DataFrame(
            {
                "Month": [month],
                "DayOfWeek": [day],
                "WeekOfYear": [1],
                "Number of scheduled trains": [scheduled_trains],
                "Average journey time": [journey_time],
            }
        )

        for col in cols:
            if col.startswith("station_"):
                pred[col] = [1 if col == f"station_{station}" else 0]
            elif col not in pred.columns:
                pred[col] = [0]

        pred = pred.reindex(columns=cols, fill_value=0)
        delay = model.predict(pred)[0]

        delay_class = (
            "delay-low" if delay < 5 else "delay-medium" if delay < 15 else "delay-high"
        )

        st.markdown(
            f"""
            <div class="metric-card">
                <h3>Retard prédit: <span class="{delay_class}">{delay:.1f} minutes</span></h3>
            </div>
            """,
            unsafe_allow_html=True,
        )
        st.write(f"R²: {metrics.get('r2', 0):.3f}")
        st.write(f"RMSE: {np.sqrt(metrics.get('mse', 0)):.2f} min")
