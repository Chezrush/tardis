"""
EPITECH PROJECT, 2025
TARDIS - Prédiction des Retards SNCF
File description:
Functions to load and preprocess SNCF dataset.
"""

import pandas as pd
import numpy as np
import streamlit as st


@st.cache_data
def load_data():
    """Load and prepare the SNCF dataset."""
    try:
        data = pd.read_csv("clean_dataset.csv", sep=";")
        data.columns = data.columns.str.strip()
        data["Date"] = pd.to_datetime(data["Date"])

        data["Year"] = data["Date"].dt.year
        data["Month"] = data["Date"].dt.month
        data["DayOfWeek"] = data["Date"].dt.dayofweek
        data["WeekOfYear"] = data["Date"].dt.isocalendar().week

        numeric_cols = data.select_dtypes(include=[np.number]).columns
        data[numeric_cols] = data[numeric_cols].fillna(0)

        return data
    except Exception as e:
        st.error(f"Erreur lors du chargement des données: {e}")
        return None


@st.cache_data
def calculate_statistics(data):
    """Compute global statistics from the dataset."""
    stats = {
        "total_trains": int(data["Number of scheduled trains"].sum()),
        "total_cancelled": int(data["Number of cancelled trains"].sum()),
        "avg_delay_departure": data["Average delay of all trains at departure"].mean(),
        "avg_delay_arrival": data["Average delay of all trains at arrival"].mean(),
        "punctuality_rate": (
            (
                data["Number of scheduled trains"]
                - data["Number of trains delayed > 15min"]
            ).sum()
            / data["Number of scheduled trains"].sum()
            * 100
        ),
        "cancellation_rate": (
            data["Number of cancelled trains"].sum()
            / data["Number of scheduled trains"].sum()
            * 100
        ),
    }
    return stats
