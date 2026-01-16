import React from 'react';
import { Info, Rotate3D, ChevronsRight } from 'lucide-react';

const CARS = [
    {
        id: 'ANXGBV_01',
        name: 'ANXGBV_01',
        color: 'Urban Khaki',
        image: 'https://images.unsplash.com/photo-1621007947382-bb3c3968e3bb?auto=format&fit=crop&q=80&w=800',
    },
    {
        id: 'ANXPBV_07',
        name: 'ANXPBV_07',
        color: 'Red Mica',
        image: 'https://images.unsplash.com/photo-1568844293986-8d0400bd4745?auto=format&fit=crop&q=80&w=800',
    },
    {
        id: 'ANXVBV_13',
        name: 'ANXVBV_13',
        color: 'Cyan Metallic',
        image: 'https://images.unsplash.com/photo-1590050604675-8178652d2f78?auto=format&fit=crop&q=80&w=800',
    },
];

const Showroom = ({ onSelectCar }) => {
    return (
        <div className="relative w-full h-[calc(100vh-80px)] overflow-hidden bg-gray-100">
            {/* Background */}
            <div
                className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage:
                        "url('./assets/images/BG V2 With cars.jpg?w=1024&auto=format&fit=crop')",
                    position: 'center',
                    size: 'cover',
                }}></div>

            {/* Content */}
            <div
                className="relative z-10 w-full h-full flex items-end justify-center pb-12 xl:pb-24 px-4"
                style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-9xl mx-auto">
                    {CARS.map((car) => (
                        <div
                            key={car.id}
                            className="flex flex-col items-center group">
                            {/* Action Buttons */}
                            <div className="mb-4 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 z-20">
                                <div className="flex items-center shadow-lg">
                                    <button className="bg-white rounded-full p-1 mr-2 border border-gray-300 hover:bg-gray-50">
                                        <Info className="text-toyota-red w-6 h-6" />
                                    </button>

                                    <button
                                        onClick={() => onSelectCar(car.id)}
                                        className="bg-toyota-red text-white flex items-center px-4 py-2 uppercase font-bold text-sm tracking-wider hover:bg-red-700 transition-colors">
                                        <span className="mr-2">View</span>
                                        <Rotate3D className="w-5 h-5 mr-1" />
                                        <span>Tour & Configure</span>
                                        <ChevronsRight className="w-5 h-5 ml-2" />
                                    </button>
                                </div>
                            </div>

                            {/* Label */}
                            <h3 className="mt-4 text-gray-800 font-bold text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                {car.name}
                            </h3>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Showroom;
