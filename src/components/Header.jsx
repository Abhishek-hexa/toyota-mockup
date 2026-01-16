import React from 'react';
import { Phone, Globe } from 'lucide-react';

const NAV_ITEMS = [
    { label: 'NEW VEHICLES', isDisabled: true },
    { label: 'VIRTUAL SHOWROOM', isActive: true, isDisabled: false },
    { label: 'CERTIFIED VEHICLES', isDisabled: true },
    { label: 'FLEET', isDisabled: true },
    { label: 'SERVICE', isDisabled: true },
    { label: 'PARTS', isDisabled: true },
    { label: 'SAYARTI', isDisabled: true },
    { label: 'OFFERS', isDisabled: true },
    { label: 'LOCATIONS', isDisabled: true },
];

const Header = () => {
    return (
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
            <div className="container mx-auto px-4 h-20 flex items-center justify-between">
                {/* Left: Logo */}
                <div className="flex-shrink-0 flex items-center mr-8 cursor-pointer">
                    <img
                        src="./assets/images/toyotaLogo.png"
                        alt="Toyota Logo"
                        className="h-8 w-auto"
                    />
                </div>

                {/* Center: Navigation */}
                <nav className="hidden xl:flex items-center space-x-5 flex-grow justify-center">
                    {NAV_ITEMS.map((item) => (
                        <button
                            key={item.label}
                            disabled={item.isDisabled && !item.isActive}
                            className={`text-xs font-bold tracking-wide uppercase transition-colors
                ${item.isActive ? 'text-toyota-red' : 'text-gray-700 hover:text-gray-900'}
                ${item.isDisabled && !item.isActive ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}>
                            {item.label}
                        </button>
                    ))}
                </nav>

                {/* Right: Utilities */}
                <div className="flex items-center space-x-6 text-xs text-gray-600 font-medium">
                    <button className="hover:text-toyota-red">عربي</button>

                    <div className="flex items-center space-x-1">
                        <Phone size={14} className="text-gray-500" />
                        <span>Call Us 1803803</span>
                    </div>

                    <div className="border-l pl-4 border-gray-300">
                        <img
                            src="./assets/images/AlSayer.png"
                            alt="Toyota Logo"
                            className="h-8 w-auto"
                        />
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
