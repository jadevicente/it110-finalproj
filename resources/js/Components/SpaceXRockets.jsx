import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

export default function SpaceXRocket({ className, sections = [] }) {
    const mountRef = useRef(null);

    useEffect(() => {
        if (!mountRef.current) return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        camera.position.z = 5;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        mountRef.current.appendChild(renderer.domElement);

        scene.add(new THREE.AmbientLight(0xffffff, 0.8));
        const dirLight = new THREE.DirectionalLight(0xffffff, 1);
        dirLight.position.set(5, 10, 6);
        scene.add(dirLight);

        const rocketGroup = new THREE.Group();
        let rocket;

        new GLTFLoader().load("/models/rocket.glb", (gltf) => {
            rocket = gltf.scene;
            rocket.scale.set(1.5, 1.5, 1.5);
            // Point the nose "forward" or "up" depending on your model
            rocket.rotation.x = Math.PI / 4; 
            rocketGroup.add(rocket);
        });

        scene.add(rocketGroup);

        // Animation Targets
        let targetX = 4;        // Start on the right
        let targetRotationZ = 0;
        let targetRotationX = Math.PI / 5;

        const onScroll = () => {
            sections.forEach((sec) => {
                const el = document.querySelector(sec.selector);
                if (!el) return;
                
                const rect = el.getBoundingClientRect();
                const center = rect.top + rect.height / 2;
                const windowCenter = window.innerHeight / 2;

                // If this section is near the center of the screen
                if (Math.abs(center - windowCenter) < window.innerHeight / 2) {
                    targetX = sec.xOffset || 0; // Use custom xOffset from props
                    targetRotationZ = sec.rotation || 0;
                }
            });
        };

        window.addEventListener("scroll", onScroll);

        const animate = () => {
            if (rocket) {
                // 1. Smoothly interpolate Position X (The "Flying" effect)
                rocketGroup.position.x += (targetX - rocketGroup.position.x) * 0.03;
                
                // 2. Idle Floating (Y-axis)
                rocketGroup.position.y = Math.sin(Date.now() * 0.0015) * 0.2;

                // 3. Smooth Rotation (Z-tilt)
                rocketGroup.rotation.z += (targetRotationZ - rocketGroup.rotation.z) * 0.05;
                
                // 4. Constant Slow Spin
                rocket.rotation.y += 0.01;
            }

            renderer.render(scene, camera);
            requestAnimationFrame(animate);
        };
        animate();

        const handleResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        };
        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
            window.removeEventListener("scroll", onScroll);
            renderer.dispose();
        };
    }, [sections]);

    // Use fixed inset-0 to make the canvas cover the background of the whole site
    return <div ref={mountRef} className="fixed inset-0 pointer-events-none z-20" />;
}