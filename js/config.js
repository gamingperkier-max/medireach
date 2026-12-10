/*
 * MediReach site settings.
 *
 * formEndpoint: the HTTPS address that receives form submissions as a JSON POST.
 *   Leave it empty for PREVIEW MODE: forms are checked, nothing is sent or stored,
 *   and visitors are clearly told that their request was not sent.
 *
 * Requests can come from minors and are sensitive. Before setting an endpoint,
 * make sure it is encrypted, access-controlled, monitored by named staff, and
 * covered by your privacy notice and consent process.
 */
window.MEDIREACH_CONFIG = {
  formEndpoint: ""
};
