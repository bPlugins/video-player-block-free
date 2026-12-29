<?php

if (!defined('ABSPATH')) exit;

class VPBP_Free_VideoPlayer{
    function __construct(){
        $this -> loaded_classes();
    }
    function loaded_classes(){
			require_once VPBP_DIR_PATH . 'includes/rootPlugin/inc/Rest_Players.php';
			require_once VPBP_DIR_PATH . 'includes/rootPlugin/inc/Init.php';
			require_once VPBP_DIR_PATH . 'includes/rootPlugin/inc/Enqueue.php';
			require_once VPBP_DIR_PATH . 'includes/rootPlugin/inc/AdminMenu.php';
			require_once VPBP_DIR_PATH . 'includes/rootPlugin/inc/Pricing.php';
			require_once VPBP_DIR_PATH . 'includes/rootPlugin/inc/ShortCode.php';
			require_once VPBP_DIR_PATH . 'includes/rootPlugin/inc/CustomColumn.php';
			require_once VPBP_DIR_PATH . 'includes/class-vpbp-rest-handler.php';

			new VPBP\Init();
			new VPBP\Enqueue();
			new VPBP\AdminMenu();
			new VPBP\Pricing();
			new VPBP\ShortCode();
			new VPBP\CustomColumn();
		}
}
new VPBP_Free_VideoPlayer();