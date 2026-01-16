import './CustomLoader.css';

const CustomLoader = () => {
    return (
        <div id="hc-loading">
            <div id="hc-loading-center">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 100 100"
                    width="200"
                    height="200">
                    <circle cx="50" cy="50" r="48" />
                    <text
                        x="50%"
                        y="50%"
                        alignmentBaseline="middle"
                        textAnchor="middle">
                        Loading...
                    </text>
                </svg>
            </div>
        </div>
    );
};

export default CustomLoader;
