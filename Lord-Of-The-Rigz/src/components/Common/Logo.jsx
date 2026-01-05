import "../../styles/cyberpunk.css"
import {ReactComponent as SiteLogo} from "/src/assets/icons/Site/LordOfTheRigz-Logo-svg.svg"

export default function Logo() {
    return (
        <div className="logo-section">
            <div className="logo-container">
                <div className="logo-glow"></div>

                <div className="logo-inner">
                    <SiteLogo className="logo-icon"/>
                    <h1 className="logo-text">Lord Of The Rigz</h1>
                </div>

                <div className="zap-lines">
                    <div className="zap-line zap-1"></div>
                    <div className="zap-line zap-2"></div>
                    <div className="zap-line zap-3"></div>
                    <div className="zap-line zap-4"></div>
                </div>
            </div>

            <p className="logo-tagline">NEXT GENERATION PERFORMANCE</p>
        </div>
    )
}
