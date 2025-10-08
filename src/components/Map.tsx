"use client";

import { SetStateAction, useRef, useState } from "react";
import { GoogleMap, useLoadScript } from "@react-google-maps/api";
import { CustomerAddress } from "@/types/models";

interface MapComponentProps {
    center: CustomerAddress;
    setCenter: (
        value: SetStateAction<CustomerAddress>
    ) => void | ((prevState: CustomerAddress) => CustomerAddress);
}

export default function MapComponent({ center, setCenter }: MapComponentProps) {
    const { isLoaded } = useLoadScript({
        googleMapsApiKey: "", // put in .env.local
    });
    const mapRef = useRef<google.maps.Map>(null);

    if (!isLoaded) return <p>Loading Map...</p>;

    return (
        <div className='relative h-full w-full'>
            <GoogleMap
                clickableIcons={false}
                options={{
                    // renderingType:
                    disableDefaultUI: true,
                    zoomControl: true,
                    streetViewControl: false,
                    mapTypeControl: false,
                    fullscreenControl: false,
                }}
                mapContainerClassName='h-full w-full'
                center={{ lat: center.latitude, lng: center.longitude }}
                zoom={16}
                onDragEnd={() => {
                    const map = mapRef.current;
                    const newCenter = map?.getCenter();
                    if (newCenter) {
                        setCenter((prev) => ({
                            ...prev,
                            latitude: newCenter.lat(),
                            longitude: newCenter.lng(),
                        }));
                    }
                }}
                onLoad={(map) => {
                    mapRef.current = map;
                }}
            ></GoogleMap>

            {/* Fixed Pin at Center */}
            <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full pointer-events-none'>
                <svg
                    xmlns='http://www.w3.org/2000/svg'
                    className='h-10 w-10 text-red-500 drop-shadow-lg'
                    fill='currentColor'
                    viewBox='0 0 24 24'
                >
                    <path d='M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5c-1.4 0-2.5-1.1-2.5-2.5S10.6 6.5 12 6.5s2.5 1.1 2.5 2.5S13.4 11.5 12 11.5z' />
                </svg>
            </div>
        </div>
    );
}
