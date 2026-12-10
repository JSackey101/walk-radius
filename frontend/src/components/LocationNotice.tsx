function LocationNotice({ message }: { message:string }) {
    // Component to display a notice about the user's location status
    return (
        <div className="location-notice">
            {message}
        </div>
    )
}

export default LocationNotice
