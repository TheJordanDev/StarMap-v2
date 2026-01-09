export function parseStarData(data: string): Star[] {
	const stars: Star[] = [];
	const lines = data.split('|-|');
	for (const line of lines) {
		if (line.trim() === '') continue;
		const starRaw = line.split('|');
		if (starRaw.length < 6) continue;
		let coords = starRaw[2].split(',');
		const star: Star = {
			id: starRaw[0],
			name: starRaw[1],
			position: [
				parseFloat(coords[0]),
				parseFloat(coords[1]),
				parseFloat(coords[2]),
			],
			constellation: starRaw[3],
			magnitude: parseFloat(starRaw[4]),
			luminosity: parseFloat(starRaw[5]),
		};
		stars.push(star);
	}
	return stars;
}

export type Star = {
	id: string;
	name: string;
	position: [number, number, number];
	constellation: string;
	magnitude: number;
	luminosity: number;
};

export type Constellation = {
	name: string;
	stars: Star[];
};

export type Marker = {
	latitude: number;
	longitude: number;
};
