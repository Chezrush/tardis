"""
EPITECH PROJECT, 2025
TARDIS - Prédiction des Retards SNCF
File description:
Main Streamlit app for delay analysis and prediction.
"""

import streamlit as st
from src_streamlit.data_loader import load_data, calculate_statistics
from src_streamlit.charts import (
    create_delay_distribution_chart,
    create_station_analysis_chart,
    create_correlation_heatmap,
)
from src_streamlit.model import train_prediction_model, predict_delay
import numpy as np

st.set_page_config(
    page_title="TARDIS - Prédiction des Retards SNCF",
    page_icon="🚄",
    layout="wide",
    initial_sidebar_state="expanded",
)

with open("src_streamlit/assets/style.css") as f:
    st.markdown(f"<style>{f.read()}</style>", unsafe_allow_html=True)


def main():
    st.title("🚄 TARDIS - Système de Prédiction des Retards SNCF")
    st.markdown("---")

    data = load_data()
    if data is None:
        st.error("Fichier 'clean_dataset.csv' introuvable.")
        return

    stats = calculate_statistics(data)
    st.subheader("📊 Statistiques Globales")

    col1, col2, col3, col4 = st.columns(4)
    with col1:
        st.metric("Trains Programmés", f"{stats['total_trains']:,}")
    with col2:
        st.metric(
            "Trains Annulés",
            f"{stats['total_cancelled']:,}",
            f"{stats['cancellation_rate']:.1f}%",
        )
    with col3:
        st.metric("Retard Moyen Départ", f"{stats['avg_delay_departure']:.1f} min")
    with col4:
        st.metric(
            "Ponctualité", f"{stats['punctuality_rate']:.1f}%", "< 15min de retard"
        )

    st.markdown("---")

    page = st.sidebar.selectbox(
        "Choisir une vue",
        [
            "📊 Vue d'ensemble",
            "📈 Analyse des retards",
            "🔍 Analyse par station",
            "🔗 Corrélations",
            "🤖 Prédiction",
        ],
    )

    if page == "📊 Vue d'ensemble":
        st.subheader("Aperçu des Données")
        st.dataframe(data.head())

    elif page == "📈 Analyse des retards":
        st.subheader("Distribution des Retards")
        st.pyplot(create_delay_distribution_chart(data))

    elif page == "🔍 Analyse par station":
        st.subheader("Performance par Station")
        st.pyplot(create_station_analysis_chart(data))

    elif page == "🔗 Corrélations":
        st.subheader("Analyse des Corrélations")
        st.pyplot(create_correlation_heatmap(data))

    elif page == "🤖 Prédiction":
        st.subheader("Prédiction des Retards")
        predict_delay(data)


if __name__ == "__main__":
    main()
