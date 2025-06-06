// lib/csv-stations.ts
import Papa from 'papaparse';

export interface CSVStationRow {
    'Date': string;
    'Service': string;
    'Departure station': string;
    'Arrival station': string;
    'Average journey time': string;
    'Number of scheduled trains': string;
    'Number of cancelled trains': string;
    'Number of trains delayed at departure': string;
    'Average delay of late trains at departure': string;
    'Average delay of all trains at departure': string;
    'Number of trains delayed at arrival': string;
    'Average delay of late trains at arrival': string;
    'Average delay of all trains at arrival': string;
    'Arrival delay comments': string;
    'Number of trains delayed > 15min': string;
    'Average delay of trains > 15min (if competing with flights)': string;
    'Number of trains delayed > 30min': string;
    'Number of trains delayed > 60min': string;
    'Pct delay due to external causes': string;
    'Pct delay due to infrastructure': string;
    'Pct delay due to traffic management': string;
    'Pct delay due to rolling stock': string;
    'Pct delay due to station management and equipment reuse': string;
    'Pct delay due to passenger handling (crowding, disabled persons, connections)': string;
}

export interface StationData {
    id: string;
    name: string;
    type: 'departure' | 'arrival';
    averageDelay: number;
    delayScore: number;
    lineColor: string;
    totalTrains: number;
    cancelledTrains: number;
}

export class CSVStationLoader {
    private stations: Map<string, StationData> = new Map();
    private isLoaded = false;

    async loadCSV(csvContent: string): Promise<void> {
        return new Promise((resolve, reject) => {
            Papa.parse(csvContent, {
                header: true,
                skipEmptyLines: true,
                dynamicTyping: false,
                delimiter: ';',
                complete: (results) => {
                    try {
                        this.processCSVData(results.data as CSVStationRow[]);
                        this.isLoaded = true;
                        resolve();
                    } catch (error) {
                        reject(error);
                    }
                },
                error: (error) => {
                    reject(error);
                }
            });
        });
    }

    private processCSVData(data: CSVStationRow[]): void {
        const stationStats = new Map<string, {
            totalDelay: number;
            totalTrains: number;
            cancelledTrains: number;
            count: number;
        }>();

        // Traiter chaque ligne du CSV
        data.forEach((row, index) => {
            const departureStation = row['Departure station']?.trim();
            const arrivalStation = row['Arrival station']?.trim();

            // Traiter la gare de départ
            if (departureStation && departureStation !== '') {
                this.updateStationStats(stationStats, departureStation, row, 'departure');
            }

            // Traiter la gare d'arrivée
            if (arrivalStation && arrivalStation !== '') {
                this.updateStationStats(stationStats, arrivalStation, row, 'arrival');
            }
        });

        // Convertir les statistiques en données de gare
        stationStats.forEach((stats, stationName) => {
            const averageDelay = stats.totalDelay / stats.count;
            const delayScore = Math.max(0, Math.min(100, 100 - (averageDelay * 2))); // Score inversé basé sur le délai

            const stationData: StationData = {
                id: this.generateStationId(stationName),
                name: stationName,
                type: 'departure', // Par défaut, peut être ajusté selon vos besoins
                averageDelay: Math.round(averageDelay * 100) / 100,
                delayScore: Math.round(delayScore),
                lineColor: this.getLineColor(stationName),
                totalTrains: stats.totalTrains,
                cancelledTrains: stats.cancelledTrains
            };

            this.stations.set(stationName.toLowerCase(), stationData);
        });
    }

    private updateStationStats(
        stationStats: Map<string, any>,
        stationName: string,
        row: CSVStationRow,
        type: 'departure' | 'arrival'
    ): void {
        if (!stationStats.has(stationName)) {
            stationStats.set(stationName, {
                totalDelay: 0,
                totalTrains: 0,
                cancelledTrains: 0,
                count: 0
            });
        }

        const stats = stationStats.get(stationName)!;

        // Calculer le délai moyen selon le type
        const delayField = type === 'departure'
            ? 'Average delay of all trains at departure'
            : 'Average delay of all trains at arrival';

        const delay = parseFloat(row[delayField]) || 0;
        const scheduledTrains = parseFloat(row['Number of scheduled trains']) || 0;
        const cancelledTrains = parseFloat(row['Number of cancelled trains']) || 0;

        stats.totalDelay += delay;
        stats.totalTrains += scheduledTrains;
        stats.cancelledTrains += cancelledTrains;
        stats.count += 1;
    }

    private generateStationId(stationName: string): string {
        // Générer un ID basé sur le nom de la gare
        return stationName.toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9-]/g, '')
            .substring(0, 50);
    }

    private getLineColor(stationName: string): string {
        // Assigner des couleurs basées sur le nom de la gare
        const colors = [
            '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57',
            '#ff9ff3', '#54a0ff', '#5f27cd', '#00d2d3', '#ff9f43'
        ];

        let hash = 0;
        for (let i = 0; i < stationName.length; i++) {
            hash = stationName.charCodeAt(i) + ((hash << 5) - hash);
        }

        return colors[Math.abs(hash) % colors.length];
    }

    public searchStations(query: string): StationData[] {
        if (!this.isLoaded || !query.trim()) {
            return [];
        }

        const searchTerm = query.toLowerCase().trim();
        const results: StationData[] = [];

        this.stations.forEach((station) => {
            if (station.name.toLowerCase().includes(searchTerm)) {
                results.push(station);
            }
        });

        // Trier par pertinence (exact match en premier, puis par score de délai)
        return results.sort((a, b) => {
            const aExact = a.name.toLowerCase().startsWith(searchTerm) ? 1 : 0;
            const bExact = b.name.toLowerCase().startsWith(searchTerm) ? 1 : 0;

            if (aExact !== bExact) {
                return bExact - aExact;
            }

            return b.delayScore - a.delayScore;
        });
    }

    public getAllStations(): StationData[] {
        return Array.from(this.stations.values())
            .sort((a, b) => a.name.localeCompare(b.name));
    }

    public isCSVLoaded(): boolean {
        return this.isLoaded;
    }

    public getStationByName(name: string): StationData | undefined {
        return this.stations.get(name.toLowerCase());
    }
}

// Instance singleton
export const csvStationLoader = new CSVStationLoader();