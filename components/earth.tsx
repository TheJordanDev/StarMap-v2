import { TextureLoader, THREE } from "expo-three";
import { useEffect, useMemo, useRef, useState } from "react";
import image from '../assets/earthmap4k.jpg';

import * as Location from 'expo-location';

import { useFrame } from "@react-three/fiber";

type EarthProps = {
  position: [number, number, number]
  radius?: number
  location?: Location.LocationObject | null
  textureOffset?: number
}

export default function Earth(props: EarthProps) {
  const mesh = useRef<THREE.Mesh>(null);
  const dotMesh = useRef<THREE.Mesh>(null);
  const [hovered, setHover] = useState(false)
  const [active, setActive] = useState(false)

  const texture = useMemo(() => {
	const loader = new TextureLoader();
	return loader.load(image);
  }, []);

  const dotPosition = useMemo(() => {
	if (!props.location?.coords) return null;
	
	const radius = props.radius ?? 1;
	const lat = (props.location.coords.latitude * Math.PI) / 180;
	const lon = (props.location.coords.longitude * Math.PI) / 180;
	
	return [
	  radius * Math.cos(lat) * Math.cos(lon),
	  radius * Math.sin(lat),
	  radius * Math.cos(lat) * Math.sin(lon)
	] as [number, number, number];
  }, [props.location, props.radius]);

  return (
	<>
	  <mesh
		{...props}
		ref={mesh}
		scale={active ? 1.5 : 1}
		rotation={[0, props.textureOffset ?? 0, 0]}
	  >
		<sphereGeometry args={[props.radius ?? 1, 32, 32]} />
		<meshStandardMaterial map={texture} />
	  </mesh>
	  {dotPosition && (
		<mesh position={dotPosition} ref={dotMesh}>
		  <sphereGeometry args={[0.01, 16, 16]} />
		  <meshStandardMaterial color="red" emissive="red" />
		</mesh>
	  )}
	</>
  )
}