import { proxy } from 'valtio';

const store = proxy({
    createShareLink: false,
    materialsJson: {},
});

export default store;
