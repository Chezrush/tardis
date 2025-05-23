"""
EPITECH PROJECT, 2025
TARDIS - Prédiction des Retards SNCF
File description:
Data visualization functions (histograms, boxplots, heatmaps).
"""

import matplotlib.pyplot as plt
import seaborn as sns


def create_delay_distribution_chart(data):
    """Create histogram and boxplot for delay distributions."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(15, 6))

    delays_dep = data["Average delay of all trains at departure"].dropna()
    ax1.hist(delays_dep, bins=30, color="skyblue", edgecolor="black")
    ax1.set_title("Distribution des Retards au Départ")
    ax1.set_xlabel("Retard moyen (min)")
    ax1.set_ylabel("Fréquence")
    ax1.axvline(
        delays_dep.mean(),
        color="red",
        linestyle="--",
        label=f"Moyenne: {delays_dep.mean():.1f}",
    )
    ax1.legend()

    delays_arr = data["Average delay of all trains at arrival"].dropna()
    ax2.boxplot(
        delays_arr,
        vert=True,
        patch_artist=True,
        boxprops=dict(facecolor="lightcoral", alpha=0.7),
    )
    ax2.set_title("Boxplot des Retards à l'Arrivée")
    ax2.set_ylabel("Retard (min)")
    ax2.grid(True)

    plt.tight_layout()
    return fig


def create_station_analysis_chart(data):
    """Create bar charts of average delay and cancellation rate by station."""
    stats = (
        data.groupby("Departure station")
        .agg(
            {
                "Average delay of all trains at departure": "mean",
                "Number of cancelled trains": "sum",
                "Number of scheduled trains": "sum",
            }
        )
        .reset_index()
    )
    stats["Cancellation Rate"] = (
        stats["Number of cancelled trains"] / stats["Number of scheduled trains"] * 100
    )
    stats = stats[stats["Number of scheduled trains"] >= 50]
    stats = stats.sort_values(
        "Average delay of all trains at departure", ascending=False
    ).head(10)

    fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(12, 10))
    ax1.barh(
        stats["Departure station"],
        stats["Average delay of all trains at departure"],
        color="lightcoral",
    )
    ax1.set_title("Top 10 - Retards Moyens par Station de Départ")
    ax1.set_xlabel("Retard moyen (min)")

    ax2.barh(stats["Departure station"], stats["Cancellation Rate"], color="orange")
    ax2.set_title("Taux d'Annulation par Station de Départ")
    ax2.set_xlabel("Taux d'annulation (%)")

    plt.tight_layout()
    return fig


def create_correlation_heatmap(data):
    """Create a heatmap of delay-related correlations."""
    cols = [
        "Average delay of all trains at departure",
        "Average delay of all trains at arrival",
        "Number of cancelled trains",
        "Number of trains delayed > 15min",
        "Pct delay due to external causes",
        "Pct delay due to infrastructure",
        "Pct delay due to traffic management",
        "Pct delay due to rolling stock",
    ]
    corr_data = data[[col for col in cols if col in data.columns]].corr()

    fig, ax = plt.subplots(figsize=(10, 8))
    sns.heatmap(corr_data, annot=True, cmap="coolwarm", fmt=".2f", ax=ax)
    ax.set_title("Corrélations entre les Facteurs de Retard")
    plt.tight_layout()
    return fig
