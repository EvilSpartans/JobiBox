import marcusImg from "../../assets/images/bdpia/marcus.png";
import louisImg from "../../assets/images/bdpia/louis.png";

const BY_ID = {
  marcus: marcusImg,
  louis: louisImg,
};

export function getBdpiaMascotImage(mascot) {
  return BY_ID[mascot] || BY_ID.marcus;
}