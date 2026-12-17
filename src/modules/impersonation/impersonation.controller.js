import impersonationService from './impersonation.service.js';
import { getAuthContext } from '../../middleware/contextStore.js';
import logger from '../../utils/logger.js';

class ImpersonationController {
    async switchToStore(req, res) {
        try {
            const { id } = req.params;
            const authUser = getAuthContext(req);
            const result = await impersonationService.switchToStore(id, authUser);

            return res.status(200).json({
                success: true,
                message: `Switched to store "${result.user.vendor.store_name}"`,
                data: result,
            });
        } catch (error) {
            logger.error(`ImpersonationController >>>> switchToStore >>>> Failed: ${error.message}`);
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to switch store',
            });
        }
    }

    async switchBack(req, res) {
        try {
            const authUser = getAuthContext(req);
            const result = await impersonationService.switchBack(authUser);

            return res.status(200).json({
                success: true,
                message: 'Switched back to Super Admin',
                data: result,
            });
        } catch (error) {
            logger.error(`ImpersonationController >>>> switchBack >>>> Failed: ${error.message}`);
            if (error.message.includes('Not currently')) {
                return res.status(400).json({ success: false, message: error.message });
            }
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to switch back to Super Admin',
            });
        }
    }
}

const impersonationController = new ImpersonationController();
export default impersonationController;
