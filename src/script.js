import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import GUI from 'lil-gui'
import { time } from 'three/tsl'
import { log } from 'three/tsl'
import { gsap } from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const scrollerSmoother = ScrollSmoother.create({
    content: '#content',
    wrapper: '#wrapper',
    smooth: 2,
    effects: false
});

/**
 * Base
 */
// Debug
const gui = new GUI()

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Textures
 */
const textureLoader = new THREE.TextureLoader()
const matcapTexture = textureLoader.load('/textures/matcaps/3.png');
matcapTexture.colorSpace = THREE.SRGBColorSpace;

/* 
* Fonts
*/
const donuts = [];
const fontLoader = new FontLoader();
const spaceSize = 15;
fontLoader.load(
    '/fonts/helvetiker_regular.typeface.json',
    (font) => {
        const group = new THREE.Group();
        group.position.y = -2.5;

        const textGeometry = new TextGeometry(
            'DL Agency',
            {
                font: font,
                size: 0.5,
                depth: 0.2,
                curveSegments: 12,
                bevelEnabled: true,
                bevelThickness: 0.03,
                bevelSize: 0.02,
                bevelOffset: 0,
                bevelSegments: 5
            }
        );
        textGeometry.computeBoundingBox();
        // textGeometry.translate(
        //     - textGeometry.boundingBox.max.x * 0.5,
        //     - textGeometry.boundingBox.max.y * 0.5,
        //     - textGeometry.boundingBox.max.z * 0.5,
        // );
        textGeometry.center();
        const textMaterial = new THREE.MeshPhysicalMaterial();
        //textMaterial.color = new THREE.Color('#ffffffff');
        textMaterial.metalness = 0.18;
        textMaterial.roughness = 0;

        textMaterial.transmission = 1
        textMaterial.ior = 2.1
        textMaterial.thickness = 0.5

        // gui.add(textMaterial, 'metalness').min(0.01).max(1).step(0.01);
        // gui.add(textMaterial, 'roughness').min(0.01).max(1).step(0.01);
        const material = new THREE.MeshMatcapMaterial({ matcap: matcapTexture });
        //material.color = new THREE.Color(0xffff00);
        //material.wireframe = true;
        const text = new THREE.Mesh(textGeometry, textMaterial);
        group.add(text);

        console.time('donuts');
        //const donutGeometry = new THREE.TorusGeometry(0.3, 0.2, 20, 45);
        const donutGeometry = new TextGeometry(
            'DL',
            {
                font: font,
                size: 0.4,
                depth: 0.2,
                curveSegments: 12,
                bevelEnabled: true,
                bevelThickness: 0.03,
                bevelSize: 0.02,
                bevelOffset: 0,
                bevelSegments: 5
            }
        );

        const textBB = textGeometry.boundingBox.clone();
        textBB.min.multiplyScalar(1.2); // можно чуть увеличить границы
        textBB.max.multiplyScalar(1.2);

        for (let i = 0; i < 200; i++) {
            const donut = new THREE.Mesh(donutGeometry, material);

            let pos;
            let attempts = 0;
            do {
                pos = new THREE.Vector3(
                    (Math.random() - 0.5) * spaceSize,
                    (Math.random() - 0.5) * spaceSize,
                    (Math.random() - 0.5) * spaceSize
                );
                attempts++;
            } while (textBB.containsPoint(pos) && attempts < 50);

            donut.position.copy(pos);

            // donut.position.x = Math.max(textGeometry.boundingBox.max.x, (Math.random() - 0.5) * 10);
            // donut.position.y = (Math.random() - 0.5) * 10;
            // donut.position.z = (Math.random() - 0.5) * 10;

            const scale = Math.random();
            donut.scale.set(scale, scale, scale)

            donut.randomValue = Math.random();

            scene.add(donut);
            donuts.push(donut);
        }
        console.timeEnd('donuts');

        const runFlyingDounts = () => {
            donuts.forEach(donut => {
                gsap.to(donut.position, {
                    duration: 80,
                    x: (Math.random() - 0.5) * spaceSize,
                    y: (Math.random() - 0.5) * spaceSize,
                    z: (Math.random() - 0.5) * spaceSize
                })
            });
        }

        runFlyingDounts();

        setInterval(() => {
            runFlyingDounts();
        }, 80000);

        const pointLight = new THREE.PointLight('#fff', 999);
        pointLight.position.x = 2;
        pointLight.position.y = 2;
        pointLight.position.z = 2;
        group.add(pointLight);


        const pointLight2 = new THREE.PointLight('#fff', 1000);
        pointLight2.position.x = 1;
        pointLight2.position.y = 1;
        pointLight2.position.z = 1;
        group.add(pointLight2);

        const pointLight3 = new THREE.PointLight('#fff', 1000);
        pointLight3.position.x = -1;
        pointLight3.position.y = 1;
        pointLight3.position.z = 1;
        group.add(pointLight3);

        const pointLight4 = new THREE.PointLight('#fff', 1000);
        pointLight4.position.x = -1;
        pointLight4.position.y = -1;
        pointLight4.position.z = 1;
        group.add(pointLight4);

        scene.add(group);


        /**
 * Sizes
 */
        const sizes = {
            width: window.innerWidth,
            height: window.innerHeight
        }

        window.addEventListener('resize', () => {
            // Update sizes
            sizes.width = window.innerWidth
            sizes.height = window.innerHeight

            // Update camera
            camera.aspect = sizes.width / sizes.height
            camera.updateProjectionMatrix()

            // Update renderer
            renderer.setSize(sizes.width, sizes.height)
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        })

        /**
         * Camera
         */
        // Base camera
        const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
        // camera.position.x = -1
        // camera.position.y = 0
        camera.position.z = 2.5

        scene.add(camera)

        const animateCamera = () => {
            const zPos = 2; // фиксированное значение оси Z

            const tl = gsap.timeline({ repeat: -1 });

            tl.to(camera.position, {
                duration: 5,
                x: 2,
                y: 2,
                z: zPos,
                ease: "power1.inOut"
            });

            tl.to(camera.position, {
                duration: 5,
                x: -2,
                y: 2,
                z: zPos,
                ease: "power1.inOut"
            });

            tl.to(camera.position, {
                duration: 5,
                x: 0,
                y: -2,
                z: zPos,
                ease: "power1.inOut"
            });

            tl.to(camera.position, {
                duration: 5,
                x: 0,
                y: 0,
                z: zPos,
                ease: "power1.inOut"
            });
        };

        // запустить один раз после инициализации сцены
        //animateCamera();

        const cube = new THREE.Mesh(
            new THREE.BoxGeometry(0.3, 0.3, 0.3),
            new THREE.MeshBasicMaterial({ color: 'red' })
        )

        cube.position.y = -2.5;

        //scene.add(cube);

        ScrollTrigger.create({
            trigger: "#content",
            start: "top top",
            end: "bottom bottom",
            onUpdate: self => {
                // прогресс от 0 до 1
                const progress = self.progress;

                // интерполяция от -3 до 3
                group.position.y = -2.5 + progress * (2.5 - (-2.5));
                // или проще:
                // cube.position.y = gsap.utils.interpolate(-3, 3, progress);
            }
        });

        let mouseProgress = { x: 0, y: 0 };

        window.addEventListener("mousemove", (e) => {
            const { innerWidth, innerHeight } = window;

            // нормализация от -0.5 до 0.5
            mouseProgress.x = (e.clientX / innerWidth) - 0.5;
            mouseProgress.y = 0.5 - (e.clientY / innerHeight);
        });



        /**
         * Renderer
         */
        const renderer = new THREE.WebGLRenderer({
            canvas: canvas
        })
        renderer.setSize(sizes.width, sizes.height)
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

        /**
         * Animate
         */
        const clock = new THREE.Clock()

        const radius = 1; // радиус окружности
        const speed = 1;

        const tick = () => {
            const elapsedTime = clock.getElapsedTime()

            donuts.forEach(donut => {
                donut.rotation.x = (donut.randomValue * elapsedTime) * 0.3;
                donut.rotation.y = (donut.randomValue * elapsedTime) * 0.3;
            })

            //cube.position.x = Math.cos(elapsedTime * 0.2) * 2
            pointLight.position.z = 1;
            pointLight.position.y = Math.sin(elapsedTime * speed) * radius;
            pointLight.position.x = Math.cos(elapsedTime * speed) * radius;

            const targetX = gsap.utils.mapRange(-0.5, 0.5, -0.2, 0.2, mouseProgress.x);
            const targetY = gsap.utils.mapRange(-0.5, 0.5, -0.2, 0.2, mouseProgress.y);

            // плавное движение камеры к целевым координатам
            camera.position.x += (targetX - camera.position.x) * 0.1;
            camera.position.y += (targetY - camera.position.y) * 0.1;

            // сила отклонения (0 = центр, 1 = край)
            // const distance = Math.min(1, Math.sqrt(mouseProgress.x ** 2 + mouseProgress.y ** 2) / 0.5);

            // // маппинг Z: центр = 2.5, край = 1.5
            // const targetZ = gsap.utils.mapRange(0, 1, 2.5, 2.3, distance);

            // // плавное движение
            // camera.position.x += (targetX - camera.position.x) * 0.1;
            // camera.position.y += (targetY - camera.position.y) * 0.1;
            // camera.position.z += (targetZ - camera.position.z) * 0.1;

            camera.lookAt(0, 0, 0);

            // Render
            renderer.render(scene, camera)

            // Call tick again on the next frame
            window.requestAnimationFrame(tick)
        }

        tick()
    }
)
