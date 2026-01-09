import React, { useEffect, useRef, useState } from 'react';
import { Canvas, RootState, useFrame } from '@react-three/fiber/native';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import Slider from '@react-native-community/slider';
import {Renderer, TextureLoader} from 'expo-three';
import * as THREE from 'three';
import Earth from '../components/earth';
import { OrbitControls } from '@react-three/drei/native';
import * as Location from 'expo-location';
import { useSpace } from '@/hooks/use-space';
import ConstellationMesh from '@/components/constellation';


type BoxProps = {
  position: [number, number, number]
}

function Box(props: BoxProps) {
  const mesh = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => (mesh.current && (mesh.current.rotation.x += delta)))
  return (
    <mesh
      {...props}
      ref={mesh}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color='orange' />
    </mesh>
  )
}

type SphereProps = {
  position: [number, number, number],
  radius?: number
}

function Sphere(props: SphereProps) {
  const mesh = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => (mesh.current && (mesh.current.rotation.x += delta)))
  return (
    <mesh
      {...props}
      ref={mesh}>
        <sphereGeometry args={[props.radius ?? 1, 32, 32]} />
        <meshStandardMaterial color='orange'/>
    </mesh>
  )
}

function ZoomSlider({ onZoomChange }: { onZoomChange: (zoom: number) => void }) {
  return (
    <View style={styles.sliderContainer}>
      <Text style={styles.sliderLabel}>Zoom</Text>
      <Slider
        style={styles.slider}
        minimumValue={3}
        maximumValue={500}
        step={0.1}
        onValueChange={onZoomChange}
        minimumTrackTintColor="#1EB1FC"
        maximumTrackTintColor="#d3d3d3"
        thumbTintColor="#1EB1FC"
      />
    </View>
  );
}

export default function App() {
  const [zoom, setZoom] = useState(5);
  const [textureOffset, setTextureOffset] = useState(-0.16);
  const cameraRef = useRef<THREE.Camera | null>(null);
  const controlsRef = useRef<any>(null);

	const {
		earthPosition,
		setEarthPosition,
		markers,
		addMarker,
		stars,
		constellations,
		highlightedConstellation,
		onStarClick,
		clearHighlight,
	} = useSpace();

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function getCurrentLocation() {
      
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      let location = await Location.getLastKnownPositionAsync({});
      setLocation(location);
    }

    getCurrentLocation();
  }, []);


  useEffect(() => {
    const cam = cameraRef.current;
    const controls = controlsRef.current;
    if (!cam) return;

    // Prefer OrbitControls target to preserve orbit direction
    if (controls && controls.target) {
      const target: THREE.Vector3 = controls.target;
      const dir = cam.position.clone().sub(target).normalize();
      cam.position.copy(target).add(dir.multiplyScalar(zoom));
      if ((cam as any).updateProjectionMatrix) {
        (cam as any).updateProjectionMatrix();
      }
      cam.lookAt(target);
      controls.update?.();
      return;
    }

    // Fallback: move along current forward direction
    const dir = new THREE.Vector3();
    cam.getWorldDirection(dir).normalize().negate(); // from camera toward lookAt
    const target = cam.position.clone().add(dir);
    cam.position.copy(target).add(dir.clone().multiplyScalar(-zoom));
    if ((cam as any).updateProjectionMatrix) {
      (cam as any).updateProjectionMatrix();
    }
    cam.lookAt(target);
  }, [zoom]);

  function onCanvasCreated(state: RootState) {
    const _gl = state.gl.getContext();
    const pixelStorei = _gl.pixelStorei.bind(_gl);
    _gl.pixelStorei = function(...args) {
      const [parameter] = args;
      switch(parameter) { 
        case _gl.UNPACK_FLIP_Y_WEBGL: 
          return pixelStorei(...args) 
      }
    }
    cameraRef.current = state.camera;
  }

  let text = 'Waiting...';
  if (errorMsg) {
    text = errorMsg;
  }

  if (location == null) {
    return (
      <View style={styles.container}>
        <Text>{text}</Text>
        <StatusBar style="auto" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Canvas onCreated={(state) => onCanvasCreated(state)} style={{ flex: 1, backgroundColor: "black" }} camera={{ position: [0, 0, zoom], fov: 75 }}>
        <ambientLight intensity={Math.PI / 2} />
        {/* <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} decay={0} intensity={Math.PI} />
        <pointLight position={[-10, -10, -10]} decay={0} intensity={Math.PI} /> */}
        <OrbitControls ref={controlsRef} enablePan={false} enableZoom={false} enableRotate={true} />
        <Earth position={[0, 0, 0]} location={location} textureOffset={textureOffset} />
        {constellations &&
						Object.keys(constellations).map(
							(constellationName) => {
								const constellation =
									constellations[constellationName];
								const isHighlighted =
									highlightedConstellation ===
									constellationName;
								return (
									<ConstellationMesh
										key={constellationName}
										stars={constellation.stars}
										onStarClick={onStarClick}
										highlighted={isHighlighted}
									/>
								);
							}
						)}
      </Canvas>
      <ZoomSlider onZoomChange={setZoom} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderContainer: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    alignItems: 'stretch',
    justifyContent: 'center',
  },
  slider: {
    width: '100%',
  },
  sliderLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  buttonContainer: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
});
