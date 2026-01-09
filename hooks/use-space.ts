import { Asset } from "expo-asset";
import { Constellation, Marker, parseStarData, Star } from "@/types";
import { useCallback, useEffect, useState } from "react";
import * as THREE from "three";

export function useSpace() {
	const [earthPosition, setEarthPosition] = useState<
		[number, number, number]
	>([0, 0, 0]);
	const [markers, setMarkers] = useState<Marker[]>([]);
	const [stars, setStars] = useState<Star[]>([]);
	const [constellations, setConstellations] = useState<
		Record<string, Constellation>
	>({});
	const [highlightedConstellation, setHighlightedConstellation] = useState<
		string | null
	>(null);

	useEffect(() => {
		async function loadStars() {
			const asset = Asset.fromModule(require('@/assets/stars.txt'));
			await asset.downloadAsync();
			const { localUri } = asset;
			const data: Star[] = [];
			const response = await fetch(localUri!);
			const text = await response.text();
			data.push(...parseStarData(text));

			setStars(data);

			const grouped: Record<string, Constellation> = {};
			data.forEach((star) => {
				if (!grouped[star.constellation]) {
					grouped[star.constellation] = {
						name: star.constellation,
						stars: [],
					};
				}
				grouped[star.constellation].stars.push(star);
			});
			setConstellations(grouped);
		}
		loadStars();
	}, []);

	const addMarker = useCallback((marker: Marker) => {
		setMarkers((prev) => [...prev, marker]);
	}, []);

	const initCameraAndControls = useCallback((canvas: HTMLCanvasElement) => {
		const camera = new THREE.PerspectiveCamera(
			75,
			canvas.width / canvas.height,
			0.1,
			1000
		);
		camera.position.set(0, 0, 10);
	}, []);

	const onStarClick = useCallback(
		(starId: string | null) => {
			if (starId === null) {
				setHighlightedConstellation(null);
				return;
			}
			const star = stars.find((s) => s.id === starId);
			if (star) {
				setHighlightedConstellation(star.constellation);
			}
		},
		[stars]
	);

	const clearHighlight = useCallback(() => {
		setHighlightedConstellation(null);
	}, []);

	return {
		earthPosition,
		setEarthPosition,
		markers,
		addMarker,
		stars,
		constellations,
		highlightedConstellation,
		onStarClick,
		clearHighlight,
		initCameraAndControls,
	};
}
