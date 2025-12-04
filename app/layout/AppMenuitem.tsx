'use client';
import Link from 'next/link';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import React, { useEffect, useContext } from 'react';
import { CSSTransition } from 'react-transition-group';
import { MenuContext } from './context/menucontext';
import { AppMenuItemProps } from '@/app/types';
import { usePathname, useSearchParams } from 'next/navigation';

const AppMenuitem = (props: AppMenuItemProps) => {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const { activeMenu, setActiveMenu } = useContext(MenuContext);
    const item = props.item;
    const key = props.parentKey ? props.parentKey + '-' + props.index : String(props.index);
    const isActiveRoute = item?.to && pathname === item.to;
    const active = activeMenu === key || activeMenu.startsWith(key + '-');
    const hasItems = item?.items && item.items.length > 0;
    const onRouteChange = (url: string) => {
        if (item?.to && item.to === url) {
            setActiveMenu(key);
        }
    };

    useEffect(() => {
        onRouteChange(pathname);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname, searchParams]);
    if (!item || item.visible === false) {
        return null;
    }
    const itemClick = (event: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
        //avoid processing disabled items
        if (item.disabled) {
            event.preventDefault();
            return;
        }

        //execute command
        if (item.command) {
            item.command({ originalEvent: event, item: item });
        }

        // toggle active state - only for items with sub-items
        if (hasItems) {
            setActiveMenu(active ? (props.parentKey as string) : key);
        } else {
            setActiveMenu(key);
        }
    };

    // Render submenu only if items exist
    const subMenu = hasItems && (
        <CSSTransition timeout={{ enter: 1000, exit: 450 }} classNames="layout-submenu" in={props.root ? true : active} key={item.label}>
            <ul>
                {item.items!.map((child, i) => {
                    return <AppMenuitem item={child} index={i} className={child.badgeClass} parentKey={key} key={child.label} />;
                })}
            </ul>
        </CSSTransition>
    );

    // Render menu item content
    const renderMenuItemContent = () => {
        const iconElement = item.icon && <i className={classNames('layout-menuitem-icon', item.icon)}></i>;
        const labelElement = <span className="layout-menuitem-text">{item.label}</span>;
        const arrowIcon = hasItems && <i className="pi pi-fw pi-angle-down layout-submenu-toggler"></i>;

        // If item has sub-items, render as anchor (non-linkable parent)
        if (hasItems) {
            return (
                <a 
                    href={item.url || '#'} 
                    onClick={(e) => itemClick(e)} 
                    className={classNames(item.class, 'p-ripple')} 
                    target={item.target} 
                    tabIndex={0}
                >
                    {iconElement}
                    {labelElement}
                    {arrowIcon}
                    <Ripple />
                </a>
            );
        }

        // If item has a route (to), render as Link for client-side navigation
        if (item.to) {
            return (
                <Link 
                    href={item.to}
                    replace={item.replaceUrl}
                    target={item.target}
                    onClick={(e) => itemClick(e)} 
                    className={classNames(item.class, 'p-ripple', { 'active-route': isActiveRoute })} 
                    tabIndex={0}
                >
                    {iconElement}
                    {labelElement}
                    <Ripple />
                </Link>
            );
        }

        // Fallback: render as anchor if url exists
        if (item.url) {
            return (
                <a 
                    href={item.url} 
                    onClick={(e) => itemClick(e)} 
                    className={classNames(item.class, 'p-ripple')} 
                    target={item.target} 
                    tabIndex={0}
                >
                    {iconElement}
                    {labelElement}
                    <Ripple />
                </a>
            );
        }

        // If no route or url, render as span (non-clickable)
        return (
            <span className={classNames(item.class, 'p-ripple')} tabIndex={0}>
                {iconElement}
                {labelElement}
            </span>
        );
    };

    return (
        <li className={classNames({ 'layout-root-menuitem': props.root, 'active-menuitem': active })}>
            {renderMenuItemContent()}
            {subMenu}
        </li>
    );
};

export default AppMenuitem;
