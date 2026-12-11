import { FaAngleUp, FaWhatsapp } from "react-icons/fa";
import styles from "../styles/floatButton.module.css";

export default function WhatsAppButton({ data }) {
  return (
    <div>
      <a
        href={`https://api.whatsapp.com/send?phone=91${data?.data?.whatsapp}&text=Please%20contact`}
        className={styles.float}
        target="_blank"
      >
        <FaWhatsapp className={styles.myFloat} />
      </a>
    </div>
  );
}
