/* eslint-disable @next/next/no-img-element */

import React, { useContext } from 'react';
import { LayoutContext } from './context/layoutcontext';
import packageInfo from '../../package.json';

const AppFooter = () => {
    const year = new Date().getFullYear();

    return (
        <div className="layout-footer"> 
            <span className="font-medium mr-2"> © {year} Pyraman. All right reserved. {packageInfo.version}</span>
        </div>
    );
};

export default AppFooter;
