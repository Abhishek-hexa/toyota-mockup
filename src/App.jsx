import { useState } from 'react';
import Header from './components/Header';
import Showroom from './components/Showroom';
import ConfiguratorCanvas from './components/ConfiguratorCanvas';

export default function App() {
    const [currentView, setCurrentView] = useState('showroom');
    const [selectedCarId, setSelectedCarId] = useState(null);

    const handleSelectCar = (carId) => {
        setSelectedCarId(carId);
        setCurrentView('configurator');
    };

    const handleBackToShowroom = () => {
        setCurrentView('showroom');
        setSelectedCarId(null);
    };
    return (
        <div className="min-h-screen bg-white">
            <Header />

            <main>
                {currentView === 'showroom' ? (
                    <Showroom onSelectCar={handleSelectCar} />
                ) : (
                    <ConfiguratorCanvas
                        carId={selectedCarId}
                        onBack={handleBackToShowroom}
                    />
                )}
            </main>
        </div>
    );
}
