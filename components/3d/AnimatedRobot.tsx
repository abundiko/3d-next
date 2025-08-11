"use client";

import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  AnimationClip,
  Box3,
  Color,
  Group,
  Mesh,
  MeshStandardMaterial,
  Vector3,
} from "three";
import type { GLTF } from "three-stdlib";

// It is highly recommended to use gltfjsx with the --types flag to auto-generate
// the correct types for your model.
// For example: npx gltfjsx public/3d/robot.glb -o src/components/RobotModel.tsx --types
// The following interface is a simplified representation.
type ActionName = "BodyRotate" | "Head Rotate";

interface GLTFAction extends AnimationClip {
  name: ActionName;
}
interface GLTFResult extends GLTF {
  nodes: {
    Scene: Group;
    // Add other nodes here as needed based on your glb structure
    // e.g., RobotArm: Mesh;
  };
  materials: {
    head: MeshStandardMaterial;
    Glass: MeshStandardMaterial;
    ["Light metal"]: MeshStandardMaterial;
    ["Red Light"]: MeshStandardMaterial;
    Metal: MeshStandardMaterial;
    body: MeshStandardMaterial;
    ["grey metal"]: MeshStandardMaterial;
  }; // You would typically have materials here
  animations: GLTFAction[];
}

interface AnimatedModelProps {
  animationName: ActionName | null;
  color?: string;
  metalness?: number;
  roughness?: number;
}

const AnimatedRobot = ({
  animationName,
  color = "#fff",
  metalness = 0.9,
  roughness = 0.3,
}: AnimatedModelProps) => {
  // We specify the type for the group reference to ensure the animation mixer is correctly set up.
  const group = useRef<Group>(null);

  useFrame(({ clock }) => {
    // console.log();

    const y = Math.sin(clock.elapsedTime);
    if (group.current){

      group.current.position.y = ((group.current.position.y * -0.8) + 1 * y) -8;
      // group.current.rotateY(0.01)
    }
  });

  // The path to the GLB file must be relative to the public directory.
  const { nodes, animations } = useGLTF(
    "/3d/robot.glb"
  ) as unknown as GLTFResult;

  // useAnimations now correctly infers the type from the animations prop.
  const { actions, names } = useAnimations(animations, group);

  useEffect(() => {
    // Return early if no animation name is provided or the action doesn't exist.
    if (!animationName || !actions[animationName]) {
      return;
    }

    // Stop all other animations by fading them out and then play the new one.
    names.forEach((name) => {
      if (actions[name]) {
        actions[name]?.fadeOut(0.5);
      }
    });

    // Play the selected animation.
    actions[animationName]?.reset().fadeIn(0.5).play();

    // The cleanup function stops and resets the animation when the component unmounts
    // or when the animation name changes.
    return () => {
      if (actions[animationName]) {
        actions[animationName]?.fadeOut(0.5).stop();
      }
    };
  }, [actions, animationName, names]);

  // We use useMemo to optimize performance by caching the processed scene.
  // This prevents re-calculating the centered and re-textured model on every render.
  const scene = useMemo(() => {
    const clonedScene = nodes.Scene.clone();

    // Auto-center the model to the scene's origin
    const box = new Box3().setFromObject(clonedScene);
    const center = box.getCenter(new Vector3());
    clonedScene.position.sub(center);

    clonedScene.traverse((child) => {
      if (child instanceof Mesh) {
        child.castShadow = true;
        child.material = new MeshStandardMaterial({
          color: new Color(color),
          metalness,
          roughness,
        });
      }
    });
    return clonedScene;
  }, [nodes.Scene, color, metalness, roughness]);

  // We ensure the object is a Group before rendering it.
  if (!nodes.Scene) {
    return null;
  }

  // The primitive object now correctly uses the group ref.
  return <primitive object={scene} ref={group} dispose={null} />;
};

export default AnimatedRobot;
