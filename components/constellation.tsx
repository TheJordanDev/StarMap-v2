import { Star } from "@/types";
import { Line } from "@react-three/drei/native";
import { useEffect, useMemo, useState } from "react";
import StarMesh from "./star";

type ConstellationMeshProps = {
	stars: Star[];
	onStarClick?: (starId: string | null) => void;
	highlighted?: boolean;
};

const ConstellationMesh = (props: ConstellationMeshProps) => {
	const [stars, setStars] = useState([] as Star[]);

	useEffect(() => {
		setStars(props.stars);
	}, [props.stars]);

	function onClick(starId: string) {
		if (!props.onStarClick) return;
		props.onStarClick(props.highlighted ? null : starId);
	}

	// Build a Float32Array of positions for the line geometry
	const linePositions = useMemo(() => {
		if (!stars || stars.length === 0) return null;
		const positions: [number, number, number][] = [];
		
		// Connect each star to every other star
		for (let i = 0; i < stars.length; i++) {
			for (let j = i + 1; j < stars.length; j++) {
				positions.push(stars[i].position);
				positions.push(stars[j].position);
			}
		}
		
		return positions;
	}, [stars]);

	return (
		<group>
			{stars.map((star, index) => (
				<StarMesh
					key={index}
					starData={star}
					onClick={onClick}
					highlighted={props.highlighted}
				/>
			))}

		{props.highlighted && linePositions && (
			<Line points={linePositions} color="white" lineWidth={5} />
		)}
		</group>
	);
};

export default ConstellationMesh;
