/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      fontFamily: {
        custom: ['Inter', 'sans-serif'],
        custom2: ['Whisper', 'cursive'],
      },
      colors: {
        'facebook': '#0866ff',
        'messenger': '#0084ff',
        'telegram': '#28a8e9',
        'twitter': '#00b2ef',
        'linkedin': '#007ebb',
        'skype': '#00aff0',
        'dropbox': '#007ee5',
        'wordpress': '#21759b',
        'vimeo': '#1ab7ea',
        'slideshare': '#0077b5',
        'vk': '#4c75a3',
        'tumblr': '#34465d',
        'yahoo': '#410093',
        'google-plus': '#dd4b39',
        'pinterest': '#bd081c',
        'youtube': '#ff0000',
        'stumbleupon': '#eb4924',
        'reddit': '#ff5700',
        'quora': '#b92b27',
        'yelp': '#af0606',
        'weibo': '#df2029',
        'producthunt': '#da552f',
        'hackernews': '#ff6600',
        'soundcloud': '#ff3300',
        'blogger': '#f57d00',
        'whatsapp': '#25d366',
        'wechat': '#09b83e',
        'line': '#00c300',
        'medium': '#02b875',
        'vine': '#00b489',
        'slack': '#3aaf85',
        'instagram': '#e4405f',
        'dribbble': '#ea4c89',
        'flickr': '#ff0084',
        'foursquare': '#f94877',
        'behance': '#131418',
        'snapchat': '#fffc00'
      }
    },
  },
  plugins: [],
}