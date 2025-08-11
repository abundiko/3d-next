"use client";

import AnimatedRobot from "@/components/3d/AnimatedRobot";
import {
  OrbitControls,
  Stars,
  Text3D,
  useHelper,
  useTexture,
} from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { ReactNode, Suspense, useRef, useState } from "react";
import {
  CameraHelper,
  DirectionalLight,
  DoubleSide,
  PointLight,
  PointLightHelper,
  SpotLight,
  SpotLightHelper,
} from "three";

const animations = [null, "BodyRotate", "Head Rotate"] as const;

function SceneMain() {
  // Refs for the lights to attach helpers
  const directionalLightRef = useRef<DirectionalLight>(null!);
  const redPointLightRef = useRef<PointLight>(null!);
  const bluePointLightRef = useRef<PointLight>(null!);
  const spotLightRef = useRef<SpotLight>(null!);

  // Use helpers to visualize lights
  // useHelper(directionalLightRef, CameraHelper, 2, "red");
  // useHelper(redPointLightRef, PointLightHelper, 0.5, "red");
  // useHelper(bluePointLightRef, PointLightHelper, 0.5, "blue");
  useHelper(spotLightRef, SpotLightHelper, "red");

  useFrame(({ clock }) => {
    const y = Math.sin(clock.elapsedTime);
    if (spotLightRef.current) {
      spotLightRef.current.position.z =
        -spotLightRef.current.position.z + -(y * 2);
    }
  });

  return (
    <>
      {/* <pointLight
        ref={redPointLightRef}
        intensity={10}
        position={[0, 1, 5]}
        color={"red"}
      />
      <pointLight
        ref={bluePointLightRef}
        intensity={10}
        position={[0, 1, -5]}
        color={"blue"}
      /> */}
      <spotLight
        ref={spotLightRef}
        // intensity={20}
        position={[4, 6, 2]}
        // color={"green"}
        // rotateX={10}
        angle={Math.PI / 10}
        lookAt={{
          x: -10,
          y: 10,
          z: 0,
        }}
        // rotation={[Math.PI * .5, 6, 0]}
        castShadow
        args={["#f00", 200, 26]}
      />
      <directionalLight
        ref={directionalLightRef}
        castShadow // Enable shadow casting for this light
        position={[0, 20, 0]}
        intensity={2}
        shadow-mapSize-width={2048} // Shadow map quality
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
    </>
  );
}

export default function HeroScene() {
  const [currentAnimation, setCurrentAnimation] =
    useState<(typeof animations)[number]>(null);

  // Define the animation names as a typed array.

  const toggleAnimation = (name: (typeof animations)[number]) => {
    setCurrentAnimation(name);
  };

  const pauseAnimation = () => {
    if (currentAnimation) {
      setCurrentAnimation(null);
    } else {
      // If paused, resume the last played animation.
      setCurrentAnimation(animations[0]); // Or a default animation.
    }
  };

  return (
    <>
      <Canvas
        shadows
        camera={{ position: [0, 2, 12], fov: 60 }}
        gl={{ antialias: true }}
        style={{ backgroundColor: "grey" }}
      >
        <axesHelper args={[3]} />
        <Room>
          <Suspense fallback={null}>
            <AnimatedRobot animationName={currentAnimation} color="#cccccc" />
          </Suspense>
          <ambientLight intensity={1} />

          {/* <hemisphereLight
            args={["#ffffff", "#fff", 1]}
            position={[0, 20, 0]}
          /> */}
          <Text3D
            font={"/fonts/EvilEmpire_Regular.json"}
            position={[-15, -5, -15]}
            scale={[2, 2, 0]}
            // castShadow
          >
            What If{"\n"}
            We Invade
            <meshStandardMaterial color={"#fff"} metalness={10} />
          </Text3D>
          <SceneMain />
          {/* <BigBlock /> */}
          {/* <Stars radius={12} count={5000} position={[0, 3, 0]} /> */}
        </Room>
        <OrbitControls minDistance={5} maxDistance={13} />
      </Canvas>
      <div className="absolute bottom-5 left-5 p-4 bg-gray-800 rounded-lg shadow-xl space-x-2">
        {animations.map((name) => (
          <button
            key={name}
            onClick={() => toggleAnimation(name)}
            className={`px-4 py-2 rounded-md transition-all duration-300 font-bold ${
              currentAnimation === name
                ? "bg-blue-600 text-white shadow-lg"
                : "bg-gray-700 text-gray-300 hover:bg-blue-500 hover:text-white"
            }`}
          >
            {name ?? "none"}
          </button>
        ))}
        <button
          onClick={pauseAnimation}
          className="px-4 py-2 rounded-md font-bold transition-all duration-300 bg-red-600 text-white hover:bg-red-500"
        >
          {currentAnimation ? "Pause" : "Play"}
        </button>
      </div>
    </>
  );
}

function Room({ children }: { children: ReactNode }) {
  const wallColor = "#fff";
  const { wall } = useTexture({
    wall: "/images/wall.jpg",
  });

  return (
    <>
      {/* Floor plane to receive shadows */}
      {children}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -10, 0]}
        receiveShadow
      >
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color={0xffffff} side={DoubleSide} />
      </mesh>
      {/* top */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 16, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#111" side={DoubleSide} />
      </mesh>
      {/* back */}
      <mesh
        // rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, -16]}
        receiveShadow
      >
        <planeGeometry args={[50, 50, 200, 200]} />
        <meshPhongMaterial
          color={wallColor}
          side={DoubleSide}
          // map={wall}
          // aoMap={wall}
          // displacementMap={wall}
          // bump
        />
      </mesh>
      {/* front */}
      <mesh
        // rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 16]}
        receiveShadow
      >
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color={wallColor} side={DoubleSide} />
      </mesh>
      {/* left */}
      <mesh
        rotation={[0, -Math.PI / 2, 0]}
        position={[-16, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color={wallColor} side={DoubleSide} />
      </mesh>
      {/* right */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[16, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color={wallColor} side={DoubleSide} />
      </mesh>
    </>
  );
}

function BigBlock() {
  return (
    <mesh>
      <boxGeometry args={[23, 23, 23, 50]} />
      <meshLambertMaterial color={"red"} wireframe side={DoubleSide} />
    </mesh>
  );
}
