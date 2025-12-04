'use client';

import React, { useState, useEffect, useRef } from 'react';
import { classNames } from 'primereact/utils';
import { Avatar } from 'primereact/avatar';

interface UserData {
    firstName?: string;
    lastName?: string;
}

const UserAvatar = () => {
    const [userData, setUserData] = useState<UserData | null>(null);
    const [dropdownVisible, setDropdownVisible] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const avatarRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Get user data from localStorage
        const getUserData = () => {
            try {
                const firstName = localStorage.getItem('firstName');
                const lastName =  localStorage.getItem('lastName');
                
                if (firstName || lastName) {
                    setUserData({
                        firstName: firstName || undefined,
                        lastName: lastName || undefined
                    });
                } else {
                    setUserData(null);
                }
            } catch (error) {
                console.error('Error reading from localStorage:', error);
                setUserData(null);
            }
        };

        getUserData();

        // Listen for storage changes
        window.addEventListener('storage', getUserData);
        
        // Also check periodically in case localStorage is updated in the same window
        const interval = setInterval(getUserData, 1000);

        return () => {
            window.removeEventListener('storage', getUserData);
            clearInterval(interval);
        };
    }, []);

    useEffect(() => {
        // Close dropdown when clicking outside
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            const container = document.querySelector('.user-avatar-container');
            if (
                container &&
                !container.contains(target)
            ) {
                setDropdownVisible(false);
            }
        };

        if (dropdownVisible) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [dropdownVisible]);  

    const getDisplayName = (): string => {
        if (userData?.firstName && userData?.lastName) {
            return `${userData.firstName} ${userData.lastName}`;
        }
        return 'Unknown user';
    };

    const toggleDropdown = () => {
        setDropdownVisible(!dropdownVisible);
    };

    const displayName = getDisplayName();

    return (
        <div className="user-avatar-container">
            <div 
                ref={avatarRef}
                className="user-avatar-wrapper" 
                onClick={toggleDropdown}
                title={displayName}
            >
                <Avatar 
                    label={userData?.firstName?.charAt(0).toUpperCase()} 
                    className="user-avatar-circle"
                    shape="circle"
                />
                <div className="user-avatar-name">
                    {displayName}
                </div>
                <button 
                    type="button"
                    className={classNames('user-avatar-arrow', { 'user-avatar-arrow-open': dropdownVisible })}
                >
                    <i className="pi pi-chevron-down" />
                </button>
            </div>
            
            {dropdownVisible && (
                <div ref={dropdownRef} className="user-avatar-dropdown">
                    <div className="user-avatar-dropdown-item">
                        <i className="pi pi-user" />
                        <span>Profile</span>
                    </div>
                    
                    <div className="user-avatar-dropdown-item">
                        <i className="pi pi-sign-out" />
                        <span>Logout</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserAvatar;

