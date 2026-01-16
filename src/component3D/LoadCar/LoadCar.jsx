import { useGLTF } from '@react-three/drei';
import { useControls, folder } from 'leva';
import { useEffect } from 'react';
import * as THREE from 'three';
import { useSnapshot } from 'valtio';
import store from '../../store/store';
import {
    compressToEncodedURIComponent,
    decompressFromEncodedURIComponent,
} from 'lz-string';

const LoadCar = ({ cameraRef, glbUrl, setBoundingBox }) => {
    const { scene, materials, nodes } = useGLTF(glbUrl);
    const snap3D = useSnapshot(store);

    // fit the object as soon as components renders and scene is available
    useEffect(() => {
        if (!scene || !cameraRef?.current) return;
        const fitToOptions = {
            cover: false,
            paddingLeft: 1,
            paddingRight: 1,
            paddingBottom: 1,
            paddingTop: 1,
        };
        cameraRef.current.minDistance = 0;
        cameraRef.current.maxDistance = 999999;
        cameraRef.current.rotateTo(Math.PI / 2, Math.PI / 2, false).then(() => {
            cameraRef.current.fitToBox(scene, false, fitToOptions).then(() => {
                // optional: further adjust camera position after fitting
                cameraRef.current.rotateTo(Math.PI / 3.5, Math.PI / 2.5, false);
            });
        });
        const box = new THREE.Box3().setFromObject(scene);
        setBoundingBox(box);
        // max zoom in can't go inside the car
        cameraRef.current.minDistance = box.max.z * 2;
        cameraRef.current.maxDistance = cameraRef.current.distance * 2;
    }, [scene, cameraRef]);

    const materialFolders = Object.keys(materials).reduce((acc, key) => {
        const mat = materials[key];
        const safeName = mat.name || key;

        acc[safeName] = folder(
            {
                [`color_${safeName}`]: {
                    value: mat.color?.getStyle() ?? '#ffffff',
                    onChange: (v) => mat.color.set(v),
                },
                [`roughness_${safeName}`]: {
                    value: mat.roughness ?? 0.5,
                    min: 0,
                    max: 1,
                    onChange: (v) => (mat.roughness = v),
                },
                [`metalness_${safeName}`]: {
                    value: mat.metalness ?? 0.5,
                    min: 0,
                    max: 1,
                    onChange: (v) => (mat.metalness = v),
                },
            },
            { collapsed: true },
        );

        return acc;
    }, {});

    const controls = useControls({
        Materials: folder(materialFolders, { collapsed: true }),
    });

    return (
        <>
            <primitive object={scene} />
        </>
    );
};
export default LoadCar;
