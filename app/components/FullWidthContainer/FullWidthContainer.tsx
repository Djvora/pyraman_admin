'use client';

import React, { ReactNode } from 'react';
import { BreadCrumb } from 'primereact/breadcrumb';
import { MenuItem } from 'primereact/menuitem';
import Link from 'next/link';
import { BreadcrumbItem } from '@/app/types';
import './FullWidthContainer.scss';
import { Divider } from 'primereact/divider';
interface FullWidthContainerProps { 
    breadCrumbItems?: BreadcrumbItem[];
    title?: ReactNode;
    linkButton?: ReactNode;
    actionButton?: ReactNode;
    filters?: ReactNode; // Filters (Category, Process, Status) - same line as action buttons
    afterHeadingButton?: ReactNode; // Show X Entry and Search - below action buttons
    children?: ReactNode;
    footerActionButton?: ReactNode;
    className?: string;
}

const FullWidthContainer: React.FC<FullWidthContainerProps> = ({
    breadCrumbItems,
    title,
    linkButton,
    actionButton,
    filters,
    afterHeadingButton,
    children,
    footerActionButton,
    className = ''
}) => {
    // Custom template for breadcrumb items
    // First item: clickable link, Last item: highlighted with primary color, Others: view-only
    const createItemTemplate = (totalItems: number) => function ItemTemplate(item: MenuItem, options: any)  {
        const itemIndex = (item.data as any)?.index ?? -1;
        const isFirstItem = itemIndex === 0;
        const isLastItem = itemIndex === totalItems - 1;
        
        // First item: make it clickable
        if (isFirstItem && item.url) {
            return (
                <Link href={item.url} className={options.className} onClick={options.onClick}>
                    <span className={options.labelClassName}>{item.label}</span>
                </Link>
            );
        }
        
        // Last item: highlight with primary color (view-only)
        if (isLastItem) {
            return (
                <span className={`${options.className} active-breadcrumb`}>
                    <span className={options.labelClassName}>{item.label}</span>
                </span>
            );
        }
        
        // Other items: view-only (no link)
        return (
            <span className={options.className}>
                <span className={options.labelClassName}>{item.label}</span>
            </span>
        );
    };

    // Convert BreadcrumbItem[] to MenuItem[] for PrimeReact Breadcrumb
    // Only first item gets URL, others are view-only
    // Store index in data for template access
    const totalItems = breadCrumbItems?.length ?? 0;
    const breadcrumbModel: MenuItem[] | undefined = breadCrumbItems?.map((item, index) => ({
        label: item.label,
        url: index === 0 ? item.to : undefined, // Only first item has URL
        data: { index }, // Store index for template
        template: createItemTemplate(totalItems) // Add template to each item
    }));

    
    return (
        <div className={`full-width-container container-width ${className}`}>
            {/* Breadcrumb Section - Top Right */}
            {breadCrumbItems && breadCrumbItems.length > 0 && (
                <div className="breadcrumb-list breadcrumb-wrapper">
                    <BreadCrumb 
                        model={breadcrumbModel} 
                        home={undefined}
                        separatorIcon={() => <span>/</span>}
                    />
                </div>
            )}
            <div className="check">
                {/* Title Section - Below Breadcrumbs, Left Aligned */}
                {title && (
                    <div className="title-section">
                        {title}
                    </div>
                )}

                {/* Action Buttons and Filters Section - Same Row */}
                {((linkButton || actionButton) || filters) && (
                    <>
                    <div className="action-filters-row flex align-items-center justify-content-between gap-2 flex-wrap">
                        {/* Left Side - Action Buttons */}
                        {(linkButton || actionButton) && (
                            <div className="action-buttons-section flex align-items-center gap-2 flex-wrap">
                                {linkButton && (
                                    <div className="link-button-section">
                                        {linkButton}
                                    </div>
                                )}
                                {actionButton && (
                                    <div className="action-button-section">
                                        {actionButton}
                                    </div>
                                )}
                            </div>
                        )}
                        
                        {/* Right Side - Filters */}
                        {filters && (
                            <div className="filters-section flex align-items-center gap-2 flex-wrap">
                                {filters}
                            </div>
                        )}
                    </div>
                    <Divider />
                    </>
                )}

                {/* After Heading Button Section - Show X Entry and Search */}
                {afterHeadingButton && (
                    <div className="after-heading-section flex align-items-center justify-content-between gap-2 flex-wrap">
                        {afterHeadingButton}
                    </div>
                    
                )}

                {/* Main Content Section */}
                {children && (
                    <div className="content-section">
                        {children}
                    </div>
                )}

                {/* Footer Action Button Section */}
                {footerActionButton && (
                    <div className="footer-section">
                        <footer className="footer">
                            {footerActionButton}
                        </footer>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FullWidthContainer;

