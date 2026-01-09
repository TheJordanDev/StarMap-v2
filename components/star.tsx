import { Star } from "@/types";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { MeshStandardMaterial } from "three";

export type StarProps = {
	starData: Star;
	onClick?: (starId: string) => void;
	highlighted?: boolean;
};

const RAINBOW_COLORS = [
	"#FF0000", // Red
	"#FF7F00", // Orange
	"#FFFF00", // Yellow
	"#00FF00", // Green
	"#0000FF", // Blue
	"#4B0082", // Indigo
	"#9400D3", // Violet
];

const StarMesh = (props: StarProps) => {
	const materialRef = useRef<MeshStandardMaterial>(null);
	const [elapsedTime, setElapsedTime] = useState(0);
	const [colorIndex, setColorIndex] = useState(0);

	useFrame((_, delta) => {
		if (props.highlighted && materialRef.current) {
			// Cycle through rainbow colors
			setElapsedTime((prev) => prev + delta);
			if (elapsedTime >= 0.5) {
				setColorIndex((prev) => (prev + 1) % RAINBOW_COLORS.length);
				setElapsedTime(0);
			}
		}
	});

	useEffect(() => {
		if (props.highlighted && materialRef.current) {
			materialRef.current.color.set(RAINBOW_COLORS[colorIndex]);
			materialRef.current.emissive.set(RAINBOW_COLORS[colorIndex]);
		}
	}, [colorIndex, props.highlighted]);

	function handleStarClick(event: ThreeEvent<MouseEvent>, starId: string) {
		if (!props.onClick) return;
		event.stopPropagation();
		props.onClick(starId);
	}

	return (
		<mesh
			position={props.starData.position}
			scale={[
				props.starData.magnitude,
				props.starData.magnitude,
				props.starData.magnitude,
			]}
			onClick={(event) => handleStarClick(event, props.starData.id)}
		>
			<sphereGeometry args={[0.2, 32, 32]} />
			<meshStandardMaterial
				ref={materialRef}
				color={props.highlighted ? RAINBOW_COLORS[colorIndex] : "white"}
				emissive={
					props.highlighted ? RAINBOW_COLORS[colorIndex] : "white"
				}
				emissiveIntensity={props.starData.luminosity}
				toneMapped={false}
			/>
		</mesh>
	);
};
export default StarMesh;
