import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import type { LatLngExpression } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import notFoundImage from '../assets/not-found-image.jpg'
import { useEffect, useRef, useState } from 'react'
import pinIcon from './Marker'
import LocationNotice from './LocationNotice'

const LONDON: LatLngExpression = [51.5074, -0.1278]

function WalkMap() {
    // Function to handle the user's location and map interactions

    // State to hold the current position of the user
    const [currentPosition, setCurrentPosition] = useState<LatLngExpression | null>(null)
    const [locationError, setLocationError] = useState<number | null>(null)
    const [startPoint, setStartPoint] = useState<LatLngExpression | null>(null)
    const userPicked = useRef(false)

    function handlePick(position: LatLngExpression) {
    // Update the start point when the user clicks on the map
        userPicked.current = true
        setStartPoint(position)
        setLocationError(null)
    }

    useEffect(() => {
        // Attempt to get the user's current position using the Geolocation API
            let ignore = false

            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        if (ignore || userPicked.current) return
                        setCurrentPosition([position.coords.latitude, position.coords.longitude])
                        setStartPoint([position.coords.latitude, position.coords.longitude])
                        setLocationError(null)
                    },
                    (error) => {
                        if (ignore || userPicked.current) return
                        setLocationError(error.code)
                        setStartPoint(LONDON) // Default to London if there's an error
                    },
                    { timeout: 10000 }
                )
            }
            
            else {
                setLocationError(2) // Geolocation not supported
                setStartPoint(LONDON) // Default to London if geolocation is not supported
            }

            return () => { 
                ignore = true 
            }
                }, [])
    return (
        // Render the map and handle location errors
        <>
        {locationError != null && <LocationNotice message={locationMessage(locationError)} />}
        <MapContainer center={LONDON} zoom={13} className="walk-map">
            {currentPosition && <MoveToPosition position={currentPosition} />}
            {startPoint && <Marker position={startPoint} icon={pinIcon} />}
            <MapClickHandler onPick={handlePick}/>
            <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" errorTileUrl={notFoundImage}/>
        </MapContainer>
        </>
    )
}

function MoveToPosition({ position }: { position: LatLngExpression }) {
    // Custom component to move the map to the specified position
    const map = useMap()
    useEffect(() => {
        map.flyTo(position, 13)
    }, [position, map])
    return null
}

function locationMessage(code: number): string {
    // Function to return a user-friendly message based on the location error code
    switch (code) {
        case 1:
            return "Location is blocked, so we're starting from London. Tap the map to choose a different starting point."
        case 2:
            return "We couldn't find your location, so we're starting from London. Tap the map to choose a different starting point."
        case 3:
            return "Finding your location took too long, so we're starting from London. Tap the map to choose a different starting point."
        default:
            return "An unknown error occurred."
    }
}

function MapClickHandler({ onPick }: { onPick: (position: LatLngExpression) => void }) {
    // Custom component to handle map click events and pass the clicked position to the parent component
    useMapEvents({
        click (e) {
            onPick(e.latlng)
        }
    })
    return null
}

export default WalkMap
