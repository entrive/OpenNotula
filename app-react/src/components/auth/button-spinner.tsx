export function ButtonSpinner() {
	return (
		<span className="signup-spinner" aria-hidden="true">
			<svg viewBox="0 0 20 20" fill="none" focusable="false" aria-hidden="true">
				<circle
					cx="10"
					cy="10"
					r="7.5"
					stroke="currentColor"
					strokeWidth="2.2"
					strokeLinecap="round"
					strokeDasharray="34 14"
				/>
			</svg>
		</span>
	);
}
