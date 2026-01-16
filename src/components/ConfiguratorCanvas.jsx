import React, { useEffect, useState } from 'react';
import {
    ArrowLeft,
    ChevronUp,
    Maximize2,
    Layers,
    Settings,
    Car,
    Upload,
    Link,
    Save,
} from 'lucide-react';
import Experience from '../component3D/Experience';
import { Tooltip } from 'antd';
import { useSnapshot } from 'valtio';
import store from '../store/store';
import CustomLoader from '../CustomLoader/CustomLoader';

const ConfiguratorCanvas = ({ carId, onBack }) => {
    const [viewMode, setViewMode] = useState('exterior');
    const [showWelcome, setShowWelcome] = useState(true);
    const [modelUploaded, setModelUploaded] = useState(false);
    const [enableLoading, setEnableLoading] = useState(false);
    const snap3D = useSnapshot(store);

    const carName = carId;
    const [glbUrl, setGlbUrl] = useState(null);
    const [modelType, setModelType] = useState('EXTERIOR');

    const uploadGLB = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.glb';

        input.onchange = () => {
            const file = input.files[0];
            if (!file) return;

            const newUrl = URL.createObjectURL(file);

            setGlbUrl((prevUrl) => {
                if (prevUrl) {
                    URL.revokeObjectURL(prevUrl);
                }
                return null; // 🔥 clear for one frame
            });
            setModelUploaded(true);

            // 🧠 next frame – clean reload
            requestAnimationFrame(() => {
                setGlbUrl(newUrl);
            });
        };

        input.click();
    };

    useEffect(() => {
        return () => {
            if (glbUrl) {
                URL.revokeObjectURL(glbUrl);
            }
        };
    }, [glbUrl]);

    const saveTheGlbToCloud = async () => {
        let blob;

        try {
            // ───────────────────────────────
            // 1. Validate inputs
            // ───────────────────────────────
            if (!glbUrl) {
                throw new Error('GLB URL is missing');
            }

            if (!carName) {
                throw new Error('Car name is missing');
            }

            // ───────────────────────────────
            // 2. Convert blob URL → real bytes
            // ───────────────────────────────
            const blobResponse = await fetch(glbUrl);

            if (!blobResponse.ok) {
                throw new Error(
                    `Failed to fetch GLB blob: ${blobResponse.status} ${blobResponse.statusText}`,
                );
            }

            blob = await blobResponse.blob();

            if (!blob || blob.size === 0) {
                throw new Error('GLB blob is empty or corrupted');
            }

            // ───────────────────────────────
            // 3. Get presigned URL
            // ───────────────────────────────
            const presignResponse = await fetch(
                'https://mnpkocrk5kwxsjiyqmek5q4hsq0eitmt.lambda-url.ap-south-1.on.aws/upload-url',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        fileName: `${Date.now()}_${carName}_${modelType}.glb`,
                        folderName: `${carName}_${modelType}`,
                    }),
                },
            );

            if (!presignResponse.ok) {
                const text = await presignResponse.text();
                throw new Error(
                    `Failed to get upload URL: ${presignResponse.status} ${text}`,
                );
            }

            let presignData;
            try {
                presignData = await presignResponse.json();
            } catch {
                throw new Error('Upload URL response is not valid JSON');
            }

            const { uploadUrl } = presignData;

            if (!uploadUrl) {
                throw new Error('uploadUrl missing from presign response');
            }

            // ───────────────────────────────
            // 4. Upload REAL binary to S3
            // ───────────────────────────────
            const uploadResponse = await fetch(uploadUrl, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'model/gltf-binary',
                    'Content-Length': blob.size.toString(),
                },
                body: blob,
            });

            if (!uploadResponse.ok) {
                throw new Error(
                    `S3 upload failed: ${uploadResponse.status} ${uploadResponse.statusText}`,
                );
            }
        } catch (error) {
            console.error('saveTheGlbToCloud FAILED:', error);

            // Optional: surface to UI
            // setError(error.message);

            throw error; // rethrow so caller can react
        }
    };

    const fetchGlbFromCloud = async (loadType) => {
        let objectUrl;
        setEnableLoading(true);

        try {
            const apiUrl = `https://mnpkocrk5kwxsjiyqmek5q4hsq0eitmt.lambda-url.ap-south-1.on.aws/latest-file?folder=${carName}_${loadType}`;

            const response = await fetch(apiUrl);

            if (!response.ok) {
                throw new Error(
                    `Failed to fetch latest file: ${response.status} ${response.statusText}`,
                );
            }

            const text = await response.text();

            let data;
            try {
                data = JSON.parse(text);
            } catch {
                throw new Error('Latest-file response is not valid JSON');
            }

            if (!data?.url) {
                throw new Error('GLB URL missing in latest-file response');
            }

            const glbResponse = await fetch(data.url);

            if (!glbResponse.ok) {
                throw new Error(
                    `Failed to download GLB: ${glbResponse.status} ${glbResponse.statusText}`,
                );
            }

            const blob = await glbResponse.blob();

            if (!blob || blob.size === 0) {
                throw new Error('Downloaded GLB is empty or corrupted');
            }

            objectUrl = URL.createObjectURL(blob);
            setGlbUrl(objectUrl);
        } catch (error) {
            console.error('fetchGlbFromCloud FAILED:', error);

            // Optional UI feedback
            // setError(error.message);

            throw error;
        }
    };

    return (
        <div className="relative w-full h-[calc(100vh-80px)] bg-gradient-to-b from-gray-50 to-gray-200 overflow-hidden font-sans select-none">
            {/* Welcome Overlay */}
            {showWelcome && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/70 backdrop-blur-[2px] animate-in fade-in">
                    <div className="text-center animate-in zoom-in-95 slide-in-from-bottom-2">
                        <h1 className="text-white text-4xl md:text-5xl font-bold uppercase tracking-wider mb-4 drop-shadow-xl">
                            WELCOME TO THE {carName}
                        </h1>
                        <div className="w-64 h-[1px] bg-gray-400/80 mx-auto mb-6" />
                        <p className="text-white text-lg font-light mb-8 tracking-wide drop-shadow-md">
                            Please click continue to lead with power
                        </p>
                        <button
                            onClick={() => {
                                (setShowWelcome(false),
                                    fetchGlbFromCloud('EXTERIOR'),
                                    setModelType('EXTERIOR'));
                            }}
                            className="bg-toyota-red hover:bg-[#cc091a] text-white font-bold py-3 px-12 rounded-full transition-all hover:scale-105 shadow-xl text-sm uppercase tracking-wider"
                            style={{ left: '35%', position: 'absolute' }}>
                            Load Exterior
                        </button>
                        <button
                            onClick={() => {
                                (setShowWelcome(false),
                                    fetchGlbFromCloud('INTERIOR'),
                                    setModelType('INTERIOR'));
                            }}
                            className="bg-toyota-red hover:bg-[#cc091a] text-white font-bold py-3 px-12 rounded-full transition-all hover:scale-105 shadow-xl text-sm uppercase tracking-wider"
                            style={{ right: '35%', position: 'absolute' }}>
                            Load Interior
                        </button>
                    </div>
                </div>
            )}
            {enableLoading && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/70 backdrop-blur-[2px] animate-in fade-in">
                    <CustomLoader />
                </div>
            )}
            {modelUploaded && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/70 backdrop-blur-[2px] animate-in fade-in">
                    <div className="text-center animate-in zoom-in-95 slide-in-from-bottom-2">
                        <h1 className="text-white text-4xl md:text-5xl font-bold uppercase tracking-wider mb-4 drop-shadow-xl">
                            WELCOME TO THE {carName}
                        </h1>
                        <div className="w-64 h-[1px] bg-gray-400/80 mx-auto mb-6" />
                        <p className="text-white text-lg font-light mb-8 tracking-wide drop-shadow-md">
                            Please select uploaded model Type
                        </p>
                        <button
                            onClick={() => {
                                (setModelUploaded(false),
                                    setModelType('EXTERIOR'));
                            }}
                            className="bg-toyota-red hover:bg-[#cc091a] text-white font-bold py-3 px-12 rounded-full transition-all hover:scale-105 shadow-xl text-sm uppercase tracking-wider"
                            style={{ left: '35%', position: 'absolute' }}>
                            Exterior
                        </button>
                        <button
                            onClick={() => {
                                (setModelUploaded(false),
                                    setModelType('INTERIOR'));
                            }}
                            className="bg-toyota-red hover:bg-[#cc091a] text-white font-bold py-3 px-12 rounded-full transition-all hover:scale-105 shadow-xl text-sm uppercase tracking-wider"
                            style={{ right: '35%', position: 'absolute' }}>
                            Interior
                        </button>
                    </div>
                </div>
            )}

            {/* Back Button */}
            <div className="absolute top-6 left-6 z-30">
                <button
                    onClick={onBack}
                    className="bg-gray-600/90 hover:bg-gray-700 text-white p-3 rounded-full backdrop-blur-md shadow-lg hover:scale-105 transition-all">
                    <ArrowLeft size={20} />
                </button>
            </div>
            <div className="absolute top-6 left-20 z-30">
                <Tooltip title="Upload GLB">
                    <button
                        onClick={uploadGLB}
                        className="bg-gray-600/90 hover:bg-gray-700 text-white p-3 rounded-full backdrop-blur-md shadow-lg hover:scale-105 transition-all">
                        <Upload size={20} />
                    </button>
                </Tooltip>
            </div>
            <div className="absolute top-6 left-36 z-30">
                <Tooltip title="Save GLB">
                    <button
                        onClick={saveTheGlbToCloud}
                        className="bg-gray-600/90 hover:bg-gray-700 text-white p-3 rounded-full backdrop-blur-md shadow-lg hover:scale-105 transition-all">
                        <Save size={20} />
                    </button>
                </Tooltip>
            </div>

            {/* View Toggle */}
            {/* <div className="absolute top-6 left-1/2 -translate-x-1/2 z-30">
                <div className="bg-gray-700/80 backdrop-blur-md rounded-full p-1.5 flex shadow-lg">
                    <button
                        onClick={() => setViewMode('exterior')}
                        className={`px-8 py-2 rounded-full text-sm transition-all ${
                            viewMode === 'exterior'
                                ? 'bg-gray-500/80 text-white'
                                : 'text-gray-300 hover:text-white'
                        }`}>
                        Exterior
                    </button>
                    <button
                        onClick={() => setViewMode('interior')}
                        className={`px-8 py-2 rounded-full text-sm transition-all ${
                            viewMode === 'interior'
                                ? 'bg-gray-500/80 text-white'
                                : 'text-gray-300 hover:text-white'
                        }`}>
                        Interior
                    </button>
                </div>
            </div> */}

            {/* Side Tools */}
            <div className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-30">
                <button className="bg-gray-600/40 hover:bg-gray-600/80 text-white p-3 rounded-full backdrop-blur-sm">
                    <Layers size={20} />
                </button>
                <button className="bg-gray-600/40 hover:bg-gray-600/80 text-white p-3 rounded-full backdrop-blur-sm">
                    <Maximize2 size={20} />
                </button>
            </div>

            {/* Main Content */}
            <div className="relative w-full h-full flex items-center justify-center">
                <Experience glbUrl={glbUrl} viewMode={viewMode} />
            </div>

            {/* Bottom Controls */}
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 flex flex-col xl:flex-row justify-between z-30 pointer-events-none gap-6">
                <div className="flex gap-4 pointer-events-auto">
                    <div className="bg-[#4a4a4a] text-white p-4 rounded-lg shadow-xl min-w-[200px]">
                        <div className="text-gray-300 text-[10px] font-bold uppercase mb-1">
                            Car: {carName}
                        </div>
                        <div className="text-sm">4X2 Mid Option</div>
                    </div>
                </div>

                <div className="flex gap-4 pointer-events-auto">
                    <button className="bg-white text-gray-800 px-6 py-3.5 rounded-full font-bold text-sm flex items-center shadow-lg">
                        <Car className="mr-3 w-5 h-5" />
                        Book a Test Drive
                    </button>
                    <button className="bg-toyota-red text-white px-6 py-3.5 rounded-full font-bold text-sm flex items-center shadow-lg">
                        <Settings className="mr-3 w-5 h-5" />
                        Configure & Book Online
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfiguratorCanvas;
